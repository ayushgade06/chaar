import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, schema as s } from "@/lib/db";
import { ApiError, clientIp, handle, rateLimit, zodMessage } from "@/lib/http";
import { verifySecret } from "@/lib/secrets";
import { setSessionCookie } from "@/lib/session";

const body = z.object({ societyId: z.uuid(), collectorId: z.uuid(), pin: z.string().regex(/^\d{4,8}$/) });

export const POST = handle(async (req: Request) => {
  rateLimit(`auth:${clientIp(req)}`, 10, 5 * 60_000);
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success) throw new ApiError("VALIDATION", zodMessage(p.error));
  // Per-account cap too: a 4-digit PIN must not be guessable by rotating IPs (10k PINs ≈ 20 days at this rate).
  rateLimit(`auth:collector:${p.data.collectorId}`, 20, 60 * 60_000);
  const [c] = await getDb().select().from(s.collectors)
    .where(and(eq(s.collectors.id, p.data.collectorId), eq(s.collectors.societyId, p.data.societyId), eq(s.collectors.active, true)));
  if (!c || !(await verifySecret(p.data.pin, c.pinHash))) throw new ApiError("UNAUTHORIZED", "Wrong PIN");
  await setSessionCookie({ role: "collector", sub: c.id, societyId: c.societyId, name: c.displayName });
  return NextResponse.json({ collector: { id: c.id, displayName: c.displayName, societyId: c.societyId, language: c.language } });
});
