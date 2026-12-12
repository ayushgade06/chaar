import "server-only";
import { and, asc, eq } from "drizzle-orm";
import sharp from "sharp";
import { z } from "zod";
import { RULES_PACKS, STREAMS, type RulesPack } from "@rules/catalog";
import { scoreBag } from "@rules/score";
import { getDb, schema as s } from "./db";
import { ApiError } from "./http";
import { merge, route, type BBox, type MergedItem } from "./pipeline";
import type { Session } from "./session";
import { verifyAndSweep } from "./vlm";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const bbox = z.tuple([z.number().min(0).max(1), z.number().min(0).max(1), z.number().min(0).max(1), z.number().min(0).max(1)]);

export const scanMetaSchema = z.object({
  clientScanId: z.uuid(),
  householdToken: z.string().regex(/^[A-Za-z0-9_-]{22}$/),
  declaredStream: z.enum(STREAMS),
  capturedAt: z.iso.datetime({ offset: true }),
  modelVersion: z.string().max(64).nullable(),
  detectorRuntime: z.enum(["webgpu", "wasm", "none"]),
  detections: z.array(z.object({ label: z.string().max(64), confidence: z.number().min(0).max(1), bbox })).max(100),
  provisionalScore: z.number().int().min(0).max(100).nullable(),
  latencyMs: z.record(z.string(), z.number()).optional(),
});
export type ScanMeta = z.infer<typeof scanMetaSchema>;

export const packFor = (id: string): RulesPack => {
  const p = RULES_PACKS[id];
  if (!p) throw new Error(`Unknown rules pack ${id}`);
  return p;
};

export type ScanResult = Awaited<ReturnType<typeof scanResult>>;

export async function scanResult(scanId: string) {
  const db = getDb();
  const [scan] = await db.select().from(s.scans).where(eq(s.scans.id, scanId));
  if (!scan) throw new ApiError("NOT_FOUND", "Scan not found");
  const items = await db.select().from(s.detections)
    .where(and(eq(s.detections.scanId, scanId), eq(s.detections.superseded, false))).orderBy(asc(s.detections.id));
  return {
    scanId: scan.id,
    declaredStream: scan.declaredStream,
    finalScore: scan.finalScore,
    provisionalScore: scan.provisionalScore,
    grade: scan.grade,
    segregated: scan.segregated,
    needsReview: scan.needsReview,
    inrRecoverable: scan.inrRecoverable,
    inrAtRisk: scan.inrAtRisk,
    vlmStatus: scan.vlmStatus,
    capturedAt: scan.capturedAt.toISOString(),
    items: items.map((d) => ({
      detectionId: d.id, label: d.label, stream: d.stream, confidence: d.confidence, source: d.source,
      vlmConfidence: d.vlmConfidence, misplaced: d.misplaced, needsHuman: d.needsHuman, reason: d.reason, bbox: d.bbox,
    })),
  };
}

async function findByClientId(clientScanId: string) {
  const [row] = await getDb().select({ id: s.scans.id }).from(s.scans).where(eq(s.scans.clientScanId, clientScanId));
  return row?.id;
}


/** The perception pipeline: normalise → route by confidence → VLM verify + sweep → merge → score. */
export async function analyzeBag(inp: { image: Buffer; declared: ScanMeta["declaredStream"]; detections: ScanMeta["detections"]; modelVersion: string | null; pack: RulesPack }) {
  const { pack } = inp;
  const known = new Set(pack.items.map((i) => i.label));
  // Normalise the upload (EXIF rotation, re-encode) — also rejects non-images.
  let raw: Buffer, W: number, H: number;
  try {
    const img = sharp(inp.image, { limitInputPixels: 40_000_000 }).rotate().resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true });
    const { data, info } = await img.jpeg({ quality: 85 }).toBuffer({ resolveWithObject: true });
    raw = data; W = info.width; H = info.height;
  } catch {
    throw new ApiError("VALIDATION", "image: not a readable image");
  }

  const [mv] = inp.modelVersion ? await getDb().select().from(s.modelVersions).where(eq(s.modelVersions.id, inp.modelVersion)) : [];
  const tauLo = mv?.tauLo ?? 0.25, tauHi = mv?.tauHi ?? 0.6;
  const dets = inp.detections.filter((d) => known.has(d.label));
  const { accepted, uncertain } = route(dets, tauLo, tauHi);

  // VLM: crops of uncertain detections (15% padding) + a full-image sweep, in one request.
  const vlmImg = await sharp(raw).resize({ width: 1024, height: 1024, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer({ resolveWithObject: true });
  const crops = await Promise.all(uncertain.map(async (d, i) => {
    const pad = 0.15;
    const x = Math.max(0, Math.floor((d.bbox[0] - d.bbox[2] * pad) * W)), y = Math.max(0, Math.floor((d.bbox[1] - d.bbox[3] * pad) * H));
    const w = Math.max(8, Math.min(W - x, Math.ceil(d.bbox[2] * (1 + 2 * pad) * W))), h = Math.max(8, Math.min(H - y, Math.ceil(d.bbox[3] * (1 + 2 * pad) * H)));
    const data = await sharp(raw).extract({ left: x, top: y, width: Math.min(w, W - x), height: Math.min(h, H - y) })
      .resize({ width: 384, height: 384, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer();
    return { index: i + 1, data, detectorLabel: d.label, confidence: d.confidence };
  }));
  const vlm = await verifyAndSweep({
    image: { data: vlmImg.data, width: vlmImg.info.width, height: vlmImg.info.height },
    crops, detectorBoxes: accepted.map((d) => ({ label: d.label, bbox: d.bbox })), declared: inp.declared, pack,
  });
  const merged = merge(accepted, uncertain, vlm.status === "ok" ? vlm : null);
  const verdict = scoreBag(inp.declared, merged.map((m) => ({ label: m.label, needsHuman: m.needsHuman })), pack);
  return { raw, merged, verdict, vlm, accepted, uncertain };
}

export async function createScan(session: Session, image: Buffer, meta: ScanMeta) {
  const db = getDb();
  const t0 = Date.now();
  const existing = await findByClientId(meta.clientScanId);
  if (existing) return { created: false, result: await scanResult(existing) };

  const [hh] = await db.select({ h: s.households, packId: s.societies.rulesPackId })
    .from(s.households).innerJoin(s.societies, eq(s.households.societyId, s.societies.id))
    .where(eq(s.households.token, meta.householdToken));
  if (!hh) throw new ApiError("NOT_FOUND", "Unknown door QR");
  if (session.role !== "superadmin" && hh.h.societyId !== session.societyId) throw new ApiError("FORBIDDEN", "This flat belongs to another society");

  const { raw, merged, verdict, vlm, accepted, uncertain } = await analyzeBag({
    image, declared: meta.declaredStream, detections: meta.detections, modelVersion: meta.modelVersion, pack: packFor(hh.packId),
  });

  const latency = { ...(meta.latencyMs ?? {}), vlm: vlm.ms, server: Date.now() - t0 };
  try {
    const scanId = await db.transaction(async (tx) => {
      const [img] = await tx.insert(s.images).values({ kind: "raw", mime: "image/jpeg", data: raw, consentForTraining: !!hh.h.consentAt }).returning({ id: s.images.id });
      const [scan] = await tx.insert(s.scans).values({
        clientScanId: meta.clientScanId, householdId: hh.h.id, collectorId: session.role === "collector" ? session.sub : null,
        declaredStream: meta.declaredStream, imageId: img.id, capturedAt: new Date(meta.capturedAt),
        modelVersionId: meta.modelVersion, detectorRuntime: meta.detectorRuntime, provisionalScore: meta.provisionalScore,
        finalScore: verdict.score, grade: verdict.grade, segregated: verdict.segregated, needsReview: verdict.needsReview,
        inrRecoverable: verdict.inrRecoverable, inrAtRisk: verdict.inrAtRisk,
        vlmStatus: vlm.status,
        vlmInputTokens: vlm.inputTokens ?? null, vlmOutputTokens: vlm.outputTokens ?? null, latencyMs: latency,
      }).returning({ id: s.scans.id });
      if (merged.length) await tx.insert(s.detections).values(merged.map((m: MergedItem, i) => ({
        scanId: scan.id, label: m.label, stream: verdict.items[i].stream, confidence: m.confidence, bbox: m.bbox as BBox | null,
        source: m.source, vlmConfidence: m.vlmConfidence, reason: m.reason, misplaced: verdict.items[i].misplaced, needsHuman: m.needsHuman,
      })));
      return scan.id;
    });
    console.log(JSON.stringify({
      evt: "scan", scanId, vlm: vlm.status, accepted: accepted.length, uncertain: uncertain.length,
      sweep: vlm.status === "ok" ? vlm.sweep.length : 0, tokensIn: vlm.inputTokens ?? 0, tokensOut: vlm.outputTokens ?? 0, latency,
    }));
    return { created: true, result: await scanResult(scanId) };
  } catch (e) {
    // Concurrent duplicate submit of the same clientScanId → return the winner.
    const dup = await findByClientId(meta.clientScanId);
    if (dup) return { created: false, result: await scanResult(dup) };
    throw e;
  }
}

export async function correctScan(session: Session, scanId: string, body: { detectionId?: string; newLabel: string; bbox?: BBox }) {
  const db = getDb();
  const [row] = await db.select({ scan: s.scans, societyId: s.households.societyId, packId: s.societies.rulesPackId })
    .from(s.scans).innerJoin(s.households, eq(s.scans.householdId, s.households.id))
    .innerJoin(s.societies, eq(s.households.societyId, s.societies.id)).where(eq(s.scans.id, scanId));
  if (!row) throw new ApiError("NOT_FOUND", "Scan not found");
  if (session.role !== "superadmin" && row.societyId !== session.societyId) throw new ApiError("FORBIDDEN", "Not your society");
  const pack = packFor(row.packId);
  const removing = body.newLabel === "none";
  if (!removing && !pack.items.some((i) => i.label === body.newLabel)) throw new ApiError("VALIDATION", "newLabel: not in the rules pack");

  await db.transaction(async (tx) => {
    let oldLabel: string | null = null;
    if (body.detectionId) {
      const [d] = await tx.select().from(s.detections).where(and(eq(s.detections.id, body.detectionId), eq(s.detections.scanId, scanId)));
      if (!d) throw new ApiError("NOT_FOUND", "Detection not found");
      oldLabel = d.label;
      await tx.update(s.detections).set({ superseded: true }).where(eq(s.detections.id, d.id));
      if (!removing)
        await tx.insert(s.detections).values({ scanId, label: body.newLabel, stream: null, confidence: 1, bbox: d.bbox, source: "human", misplaced: false });
    } else if (!removing) {
      await tx.insert(s.detections).values({ scanId, label: body.newLabel, stream: null, confidence: 1, bbox: body.bbox ?? null, source: "human", misplaced: false });
    }
    await tx.insert(s.corrections).values({ scanId, detectionId: body.detectionId ?? null, oldLabel, newLabel: body.newLabel, byRole: session.role, byId: session.sub });

    // Rescore from the surviving items.
    const live = await tx.select().from(s.detections).where(and(eq(s.detections.scanId, scanId), eq(s.detections.superseded, false))).orderBy(asc(s.detections.id));
    const v = scoreBag(row.scan.declaredStream, live.map((d) => ({ label: d.label, needsHuman: d.needsHuman })), pack);
    for (let i = 0; i < live.length; i++)
      await tx.update(s.detections).set({ stream: v.items[i].stream, misplaced: v.items[i].misplaced }).where(eq(s.detections.id, live[i].id));
    await tx.update(s.scans).set({
      finalScore: v.score, grade: v.grade, segregated: v.segregated, needsReview: v.needsReview, inrRecoverable: v.inrRecoverable, inrAtRisk: v.inrAtRisk,
    }).where(eq(s.scans.id, scanId));
  });
  return scanResult(scanId);
}
