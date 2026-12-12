import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, schema as s } from "@/lib/db";
import { expandFlats } from "@/lib/flats";
import { assertUuid, requireManager } from "@/lib/guard";
import { ApiError, handle, zodMessage } from "@/lib/http";
import { newToken } from "@/lib/secrets";

const body = z.object({ pattern: z.string().min(1).max(4000), language: z.enum(["en", "hi", "mr"]).default("mr") });

export const POST = handle(async (req: Request, ctx: RouteContext<"/api/admin/societies/[id]/households">) => {
  const { id } = await ctx.params;
  assertUuid(id);
  await requireManager(id);
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success) throw new ApiError("VALIDATION", zodMessage(p.error));
  let flats: string[];
  try {
    flats = expandFlats(p.data.pattern);
  } catch (e) {
    throw new ApiError("VALIDATION", (e as Error).message);
  }
  if (!flats.length) throw new ApiError("VALIDATION", "pattern: no flats");
  const rows = await getDb().insert(s.households)
    .values(flats.map((flatLabel) => ({ societyId: id, flatLabel, token: newToken(), language: p.data.language })))
    .onConflictDoNothing({ target: [s.households.societyId, s.households.flatLabel] })
    .returning({ id: s.households.id, flatLabel: s.households.flatLabel });
  return NextResponse.json({ created: rows.length, skippedExisting: flats.length - rows.length, households: rows }, { status: 201 });
});
