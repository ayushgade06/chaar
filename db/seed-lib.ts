// Seeding logic shared by `npm run db:seed` (Neon) and tests (PGlite).
import { eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as s from "./schema";
import { IN_SWM_2026, STREAMS, type RulesPack, type Stream } from "../packages/rules/catalog";
import { scoreBag } from "../packages/rules/score";
import { hashSecret, newToken } from "../src/lib/secrets";

type Db = PgDatabase<PgQueryResultHKT, typeof s>;

import { DEMO_COLLECTORS, DEMO_MANAGER_PASSCODE, DEMO_SOCIETY_ID } from "./demo";
export { DEMO_COLLECTORS, DEMO_MANAGER_PASSCODE, DEMO_SOCIETY_ID };

export async function seedRulesPack(db: Db, pack: RulesPack = IN_SWM_2026) {
  await db.insert(s.rulesPacks)
    .values({ id: pack.id, name: pack.name, version: pack.version, effectiveFrom: pack.effectiveFrom, sourceUrls: pack.sourceUrls, penalties: pack.penalties })
    .onConflictDoUpdate({ target: s.rulesPacks.id, set: { name: pack.name, version: pack.version, penalties: pack.penalties, sourceUrls: pack.sourceUrls } });
  for (const it of pack.items) {
    const row = {
      rulesPackId: pack.id, label: it.label, stream: it.stream, recyclable: it.recyclable, avgMassG: it.avgMassG,
      rateInrPerKg: it.rateInrPerKg, rateSource: pack.rateSource, rateDate: pack.rateDate,
      i18n: { name: it.name, explain: it.explain, fix: it.fix },
    };
    await db.insert(s.catalogItems).values(row)
      .onConflictDoUpdate({ target: [s.catalogItems.rulesPackId, s.catalogItems.label], set: row });
  }
}

export async function seedModelVersion(db: Db, m: { id: string; onnxUrl: string; tauLo: number; tauHi: number; metrics: unknown }) {
  await db.insert(s.modelVersions).values(m).onConflictDoUpdate({ target: s.modelVersions.id, set: m });
}

// Deterministic PRNG so the synthetic demo history is reproducible.
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function seedDemoSociety(db: Db, opts: { days?: number; reset?: boolean } = {}) {
  const days = opts.days ?? 56;
  const existing = await db.select({ id: s.societies.id }).from(s.societies).where(eq(s.societies.id, DEMO_SOCIETY_ID));
  if (existing.length && !opts.reset) return { skipped: true };
  if (existing.length) await db.delete(s.societies).where(eq(s.societies.id, DEMO_SOCIETY_ID));

  await db.insert(s.societies).values({
    id: DEMO_SOCIETY_ID, name: "Demo society (synthetic)", city: "Pune", rulesPackId: IN_SWM_2026.id,
    managerPasscodeHash: await hashSecret(DEMO_MANAGER_PASSCODE), isDemo: true,
  });
  for (const c of DEMO_COLLECTORS)
    await db.insert(s.collectors).values({ id: c.id, societyId: DEMO_SOCIETY_ID, displayName: c.displayName, pinHash: await hashSecret(c.pin), language: "mr" });

  const rand = mulberry32(2026);
  const langs = ["mr", "mr", "hi", "en"] as const;
  const flats: { flatLabel: string; token: string; language: (typeof langs)[number] }[] = [];
  for (let floor = 1; floor <= 4; floor++)
    for (let n = 1; n <= 10; n++)
      flats.push({ flatLabel: `A-${floor}${String(n).padStart(2, "0")}`, token: newToken(), language: langs[Math.floor(rand() * langs.length)] });
  const hh = await db.insert(s.households).values(flats.map((f) => ({ ...f, societyId: DEMO_SOCIETY_ID }))).returning();

  // Synthetic scan history: each flat has a fixed (random) contamination
  // propensity. No engineered improvement trend — this is demo data, not evidence.
  const byStream: Record<Stream, string[]> = { wet: [], dry: [], sanitary: [], special_care: [] };
  for (const it of IN_SWM_2026.items) byStream[it.stream].push(it.label);
  const pick = <T,>(a: T[]) => a[Math.floor(rand() * a.length)];
  const now = Date.now();
  const scanRows: (typeof s.scans.$inferInsert)[] = [];
  const detRows: (typeof s.detections.$inferInsert & { _scan: number })[] = [];
  for (const h of hh) {
    const propensity = 0.05 + rand() * 0.45;
    for (let d = days; d >= 1; d--) {
      if (rand() < 0.15) continue; // missed days
      const declared: Stream = rand() < 0.5 ? "wet" : rand() < 0.85 ? "dry" : rand() < 0.8 ? "sanitary" : "special_care";
      const labels = Array.from({ length: 1 + Math.floor(rand() * 4) }, () => pick(byStream[declared]));
      if (rand() < propensity) {
        const others = STREAMS.filter((x) => x !== declared);
        const r = rand();
        const s2: Stream =
          r < 0.08 && declared !== "special_care" ? "special_care" : r < 0.3 && declared !== "sanitary" ? "sanitary" : pick(others);
        labels.push(pick(byStream[s2]));
      }
      const v = scoreBag(declared, labels.map((label) => ({ label })), IN_SWM_2026);
      const captured = new Date(now - d * 86400000 + (7 + rand() * 3) * 3600000);
      const idx = scanRows.length;
      scanRows.push({
        clientScanId: crypto.randomUUID(), householdId: h.id, collectorId: DEMO_COLLECTORS[idx % 2].id, declaredStream: declared,
        capturedAt: captured, receivedAt: captured, modelVersionId: null, detectorRuntime: "synthetic",
        provisionalScore: v.score, finalScore: v.score, grade: v.grade, segregated: v.segregated, needsReview: false,
        inrRecoverable: v.inrRecoverable, inrAtRisk: v.inrAtRisk, vlmStatus: "skipped", isSynthetic: true,
        latencyMs: { collectorSeconds: Math.round(6 + rand() * 10) },
      });
      for (const it of v.items) detRows.push({ _scan: idx, scanId: "", label: it.label, stream: it.stream, confidence: 0.9, source: "detector", misplaced: it.misplaced });
    }
  }
  for (let i = 0; i < scanRows.length; i += 500) {
    const ids = await db.insert(s.scans).values(scanRows.slice(i, i + 500)).returning({ id: s.scans.id });
    const chunk = detRows.filter((d) => d._scan >= i && d._scan < i + 500).map(({ _scan, ...d }) => ({ ...d, scanId: ids[_scan - i].id }));
    for (let j = 0; j < chunk.length; j += 1000) await db.insert(s.detections).values(chunk.slice(j, j + 1000));
  }
  return { skipped: false, households: hh.length, scans: scanRows.length };
}
