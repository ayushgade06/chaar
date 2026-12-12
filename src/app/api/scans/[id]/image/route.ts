import { eq } from "drizzle-orm";
import { getDb, schema as s } from "@/lib/db";
import { assertUuid, requireRole } from "@/lib/guard";
import { ApiError, handle } from "@/lib/http";

// Private bag photo: only collectors/managers of the same society.
export const GET = handle(async (_req: Request, ctx: RouteContext<"/api/scans/[id]/image">) => {
  const session = await requireRole("collector", "manager", "superadmin");
  const { id } = await ctx.params;
  assertUuid(id);
  const [row] = await getDb().select({ data: s.images.data, mime: s.images.mime, societyId: s.households.societyId })
    .from(s.scans).innerJoin(s.households, eq(s.scans.householdId, s.households.id))
    .innerJoin(s.images, eq(s.scans.imageId, s.images.id)).where(eq(s.scans.id, id));
  if (!row) throw new ApiError("NOT_FOUND", "No image");
  if (session.role !== "superadmin" && row.societyId !== session.societyId) throw new ApiError("FORBIDDEN", "Not your society");
  return new Response(new Uint8Array(row.data), { headers: { "content-type": row.mime, "cache-control": "private, max-age=300" } });
});
