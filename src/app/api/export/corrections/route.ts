import { desc, eq } from "drizzle-orm";
import { getDb, schema as s } from "@/lib/db";
import { requireRole } from "@/lib/guard";
import { handle } from "@/lib/http";

// NDJSON of human corrections for the retraining loop (§17.5). Images are
// referenced by URL and only for households that consented to training use.
export const GET = handle(async (req: Request) => {
  await requireRole("superadmin");
  const origin = new URL(req.url).origin;
  const rows = await getDb().select({
    c: s.corrections, bbox: s.detections.bbox, imageId: s.scans.imageId, consent: s.households.consentAt, declared: s.scans.declaredStream,
  }).from(s.corrections)
    .innerJoin(s.scans, eq(s.corrections.scanId, s.scans.id))
    .innerJoin(s.households, eq(s.scans.householdId, s.households.id))
    .leftJoin(s.detections, eq(s.corrections.detectionId, s.detections.id))
    .orderBy(desc(s.corrections.createdAt)).limit(10_000);
  const lines = rows.map((r) => JSON.stringify({
    scanId: r.c.scanId, declaredStream: r.declared, oldLabel: r.c.oldLabel, newLabel: r.c.newLabel, bbox: r.bbox, byRole: r.c.byRole,
    createdAt: r.c.createdAt, imageUrl: r.consent && r.imageId ? `${origin}/api/scans/${r.c.scanId}/image` : null,
  }));
  return new Response(lines.join("\n") + (lines.length ? "\n" : ""), { headers: { "content-type": "application/x-ndjson" } });
});
