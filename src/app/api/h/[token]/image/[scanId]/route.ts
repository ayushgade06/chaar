import { and, eq } from "drizzle-orm";
import { getDb, schema as s } from "@/lib/db";
import { assertUuid } from "@/lib/guard";
import { ApiError, handle } from "@/lib/http";

// A household may see photos of its own bags only (token is the credential).
export const GET = handle(async (_req: Request, ctx: RouteContext<"/api/h/[token]/image/[scanId]">) => {
  const { token, scanId } = await ctx.params;
  assertUuid(scanId);
  if (!/^[A-Za-z0-9_-]{22}$/.test(token)) throw new ApiError("NOT_FOUND", "Not found");
  const [row] = await getDb().select({ data: s.images.data, mime: s.images.mime })
    .from(s.scans).innerJoin(s.households, eq(s.scans.householdId, s.households.id))
    .innerJoin(s.images, eq(s.scans.imageId, s.images.id))
    .where(and(eq(s.scans.id, scanId), eq(s.households.token, token)));
  if (!row) throw new ApiError("NOT_FOUND", "Not found");
  return new Response(new Uint8Array(row.data), { headers: { "content-type": row.mime, "cache-control": "private, max-age=300" } });
});
