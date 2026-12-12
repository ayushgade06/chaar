import { NextResponse } from "next/server";
import { assertUuid, requireManager } from "@/lib/guard";
import { ApiError, handle } from "@/lib/http";
import { monthReport } from "@/lib/queries";

export const GET = handle(async (req: Request, ctx: RouteContext<"/api/societies/[id]/report">) => {
  const { id } = await ctx.params;
  assertUuid(id);
  await requireManager(id);
  const month = new URL(req.url).searchParams.get("month") ?? "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new ApiError("VALIDATION", "month: expected YYYY-MM");
  return NextResponse.json(await monthReport(id, month));
});
