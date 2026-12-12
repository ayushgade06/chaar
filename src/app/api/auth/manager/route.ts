import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { getDb, schema as s } from "@/lib/db";
import { ApiError, clientIp, handle, rateLimit, zodMessage } from "@/lib/http";
import { verifySecret } from "@/lib/secrets";
import { setSessionCookie } from "@/lib/session";

const body = z.union([
  z.object({ societyId: z.uuid(), passcode: z.string().min(4).max(128) }),
  z.object({ superadmin: z.literal(true), passcode: z.string().min(4).max(128) }),
]);

const eqStr = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export const POST = handle(async (req: Request) => {
  rateLimit(`auth:${clientIp(req)}`, 10, 5 * 60_000);
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success) throw new ApiError("VALIDATION", zodMessage(p.error));
  rateLimit(`auth:manager:${"superadmin" in p.data ? "superadmin" : p.data.societyId}`, 20, 60 * 60_000);
  if ("superadmin" in p.data) {
    const sa = process.env.SUPERADMIN_PASSCODE;
    if (!sa || !eqStr(p.data.passcode, sa)) throw new ApiError("UNAUTHORIZED", "Wrong passcode");
    await setSessionCookie({ role: "superadmin", sub: "superadmin", societyId: null, name: "Super admin" });
    return NextResponse.json({ role: "superadmin" });
  }
  const [soc] = await getDb().select().from(s.societies).where(eq(s.societies.id, p.data.societyId));
  if (!soc || !(await verifySecret(p.data.passcode, soc.managerPasscodeHash))) throw new ApiError("UNAUTHORIZED", "Wrong passcode");
  await setSessionCookie({ role: "manager", sub: soc.id, societyId: soc.id, name: `${soc.name} manager` });
  return NextResponse.json({ role: "manager", societyId: soc.id });
});
