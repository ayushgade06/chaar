import { NextResponse } from "next/server";
import { z } from "zod";
import { assertUuid, requireRole } from "@/lib/guard";
import { ApiError, handle, zodMessage } from "@/lib/http";
import { correctScan } from "@/lib/scan-service";

const body = z.object({
  detectionId: z.uuid().optional(),
  newLabel: z.string().min(1).max(64), // a catalog label, or "none" to remove a false detection
  bbox: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1), z.number().min(0).max(1), z.number().min(0).max(1)]).optional(),
}).refine((b) => b.newLabel !== "none" || b.detectionId, { message: "detectionId is required to remove an item", path: ["detectionId"] });

export const POST = handle(async (req: Request, ctx: RouteContext<"/api/scans/[id]/corrections">) => {
  const session = await requireRole("collector", "manager", "superadmin");
  const { id } = await ctx.params;
  assertUuid(id);
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success) throw new ApiError("VALIDATION", zodMessage(p.error));
  return NextResponse.json(await correctScan(session, id, p.data));
});
