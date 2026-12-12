import { NextResponse } from "next/server";
import { z } from "zod";
import { RULES_PACKS } from "@rules/catalog";
import { getDb, schema as s } from "@/lib/db";
import { requireRole } from "@/lib/guard";
import { ApiError, handle, zodMessage } from "@/lib/http";
import { hashSecret } from "@/lib/secrets";

const body = z.object({
  name: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(60),
  passcode: z.string().min(8).max(128),
  rulesPackId: z.string().default("IN-SWM-2026"),
});

export const POST = handle(async (req: Request) => {
  await requireRole("superadmin");
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success) throw new ApiError("VALIDATION", zodMessage(p.error));
  if (!RULES_PACKS[p.data.rulesPackId]) throw new ApiError("VALIDATION", "rulesPackId: unknown");
  const [soc] = await getDb().insert(s.societies).values({
    name: p.data.name, city: p.data.city, rulesPackId: p.data.rulesPackId, managerPasscodeHash: await hashSecret(p.data.passcode),
  }).returning({ id: s.societies.id, name: s.societies.name });
  return NextResponse.json({ society: soc }, { status: 201 });
});
