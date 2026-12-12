import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, schema as s } from "@/lib/db";
import { assertUuid } from "@/lib/guard";
import { handle } from "@/lib/http";

// Public: collector display names for the PIN sign-in screen.
export const GET = handle(async (_req: Request, ctx: RouteContext<"/api/societies/[id]/collectors">) => {
  const { id } = await ctx.params;
  assertUuid(id);
  const rows = await getDb().select({ id: s.collectors.id, displayName: s.collectors.displayName, language: s.collectors.language })
    .from(s.collectors).where(and(eq(s.collectors.societyId, id), eq(s.collectors.active, true))).orderBy(asc(s.collectors.displayName));
  return NextResponse.json({ collectors: rows });
});
