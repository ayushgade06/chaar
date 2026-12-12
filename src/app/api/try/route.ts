import { NextResponse } from "next/server";
import { z } from "zod";
import { IN_SWM_2026, STREAMS } from "@rules/catalog";
import { ApiError, clientIp, handle, rateLimit, zodMessage } from "@/lib/http";
import { analyzeBag, MAX_IMAGE_BYTES } from "@/lib/scan-service";

// Public sandbox for the landing page: runs the real hybrid pipeline on a
// photo but stores NOTHING. Tight limits because every call can hit the VLM.
const meta = z.object({
  declaredStream: z.enum(STREAMS),
  modelVersion: z.string().max(64).nullable(),
  detections: z.array(z.object({
    label: z.string().max(64), confidence: z.number().min(0).max(1),
    bbox: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1), z.number().min(0).max(1), z.number().min(0).max(1)]),
  })).max(100),
});

export const POST = handle(async (req: Request) => {
  rateLimit(`try:${clientIp(req)}`, 8, 60 * 60_000);
  rateLimit("try:global", 300, 24 * 3600_000);
  const form = await req.formData().catch(() => null);
  const image = form?.get("image");
  if (!(image instanceof File)) throw new ApiError("VALIDATION", "image: required");
  if (image.size > MAX_IMAGE_BYTES) throw new ApiError("PAYLOAD_TOO_LARGE", "Image must be under 4 MB");
  let raw: unknown = null;
  try {
    raw = JSON.parse(String(form?.get("meta") ?? "null"));
  } catch {}
  const m = meta.safeParse(raw);
  if (!m.success) throw new ApiError("VALIDATION", zodMessage(m.error));
  const t0 = Date.now();
  const r = await analyzeBag({ image: Buffer.from(await image.arrayBuffer()), declared: m.data.declaredStream, detections: m.data.detections, modelVersion: m.data.modelVersion, pack: IN_SWM_2026 });
  return NextResponse.json({
    finalScore: r.verdict.score, grade: r.verdict.grade, segregated: r.verdict.segregated, needsReview: r.verdict.needsReview,
    inrRecoverable: r.verdict.inrRecoverable, inrAtRisk: r.verdict.inrAtRisk, vlmStatus: r.vlm.status,
    items: r.merged.map((it, i) => ({ ...it, stream: r.verdict.items[i].stream, misplaced: r.verdict.items[i].misplaced })),
    usage: { inputTokens: r.vlm.inputTokens ?? 0, outputTokens: r.vlm.outputTokens ?? 0, vlmMs: r.vlm.ms, serverMs: Date.now() - t0 },
  });
});
