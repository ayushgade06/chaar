import { NextResponse } from "next/server";
import { ApiError, clientIp, handle, rateLimit } from "@/lib/http";
import { householdCard } from "@/lib/queries";

// Public by unguessable 128-bit token; returns only that flat's data.
export const GET = handle(async (req: Request, ctx: RouteContext<"/api/h/[token]">) => {
  rateLimit(`h:${clientIp(req)}`, 60, 60_000);
  const { token } = await ctx.params;
  if (!/^[A-Za-z0-9_-]{22}$/.test(token)) throw new ApiError("NOT_FOUND", "Not found");
  const card = await householdCard(token);
  if (!card) throw new ApiError("NOT_FOUND", "Not found");
  return NextResponse.json(card, { headers: { "cache-control": "private, no-store" } });
});
