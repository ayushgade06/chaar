import { NextResponse } from "next/server";
import { assertUuid, requireManager } from "@/lib/guard";
import { ApiError, handle } from "@/lib/http";
import { dashboard } from "@/lib/queries";

export const GET = handle(async (req: Request, ctx: RouteContext<"/api/societies/[id]/dashboard">) => {
  const { id } = await ctx.params;
  assertUuid(id);
  await requireManager(id);
  const range = new URL(req.url).searchParams.get("range") ?? "30d";
  if (range !== "7d" && range !== "30d") throw new ApiError("VALIDATION", "range: expected 7d or 30d");
  return NextResponse.json(await dashboard(id, range));
});
