import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, schema as s } from "@/lib/db";
import { assertUuid, requireManager } from "@/lib/guard";
import { ApiError, handle, zodMessage } from "@/lib/http";
import { hashSecret } from "@/lib/secrets";

const body = z.object({
  displayName: z.string().trim().min(2).max(60),
  pin: z.string().regex(/^\d{4,8}$/, "4–8 digits"),
  language: z.enum(["en", "hi", "mr"]).default("mr"),
});

export const POST = handle(async (req: Request, ctx: RouteContext<"/api/admin/societies/[id]/collectors">) => {
  const { id } = await ctx.params;
  assertUuid(id);
  await requireManager(id);
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success) throw new ApiError("VALIDATION", zodMessage(p.error));
  const [c] = await getDb().insert(s.collectors).values({ societyId: id, displayName: p.data.displayName, pinHash: await hashSecret(p.data.pin), language: p.data.language })
    .returning({ id: s.collectors.id, displayName: s.collectors.displayName });
  return NextResponse.json({ collector: c }, { status: 201 });
});
