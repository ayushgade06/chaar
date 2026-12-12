import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, schema as s } from "@/lib/db";
import { requireRole } from "@/lib/guard";
import { ApiError, handle, rateLimit, zodMessage } from "@/lib/http";
import { createScan, MAX_IMAGE_BYTES, scanMetaSchema } from "@/lib/scan-service";

const MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);

export const POST = handle(async (req: Request) => {
  const session = await requireRole("collector", "superadmin");
  rateLimit(`scan:${session.sub}`, 30, 60_000);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_IMAGE_BYTES + 256 * 1024) throw new ApiError("PAYLOAD_TOO_LARGE", "Image must be under 4 MB");
  const form = await req.formData().catch(() => null);
  if (!form) throw new ApiError("VALIDATION", "Expected multipart/form-data");
  const image = form.get("image");
  if (!(image instanceof File)) throw new ApiError("VALIDATION", "image: required");
  if (image.size > MAX_IMAGE_BYTES) throw new ApiError("PAYLOAD_TOO_LARGE", "Image must be under 4 MB");
  if (!MIMES.has(image.type)) throw new ApiError("VALIDATION", "image: must be JPEG, PNG or WebP");
  let metaJson: unknown;
  try {
    metaJson = JSON.parse(String(form.get("meta") ?? ""));
  } catch {
    throw new ApiError("VALIDATION", "meta: invalid JSON");
  }
  const meta = scanMetaSchema.safeParse(metaJson);
  if (!meta.success) throw new ApiError("VALIDATION", zodMessage(meta.error));
  const { created, result } = await createScan(session, Buffer.from(await image.arrayBuffer()), meta.data);
  return NextResponse.json(result, { status: created ? 201 : 200 });
});

// The signed-in collector's recent scans (History tab).
export const GET = handle(async () => {
  const session = await requireRole("collector");
  const rows = await getDb().select({
    scanId: s.scans.id, flatLabel: s.households.flatLabel, declaredStream: s.scans.declaredStream, score: s.scans.finalScore,
    grade: s.scans.grade, segregated: s.scans.segregated, needsReview: s.scans.needsReview, capturedAt: s.scans.capturedAt, vlmStatus: s.scans.vlmStatus,
  }).from(s.scans).innerJoin(s.households, eq(s.scans.householdId, s.households.id))
    .where(eq(s.scans.collectorId, session.sub)).orderBy(desc(s.scans.capturedAt)).limit(30);
  return NextResponse.json({ scans: rows });
});
