import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getDb } from "@/lib/db";
import { ApiError, handle } from "@/lib/http";

// Privacy job: delete raw bag photos older than 30 days unless the household
// consented to training use. Called daily by the Vercel schedule in vercel.json (GET, with
// `Authorization: Bearer $CRON_SECRET`), or POST it yourself with that header.
const purge = handle(async (req: Request) => {
  const secret = process.env.CRON_SECRET;
  const got = req.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  if (!secret || got.length !== secret.length || !timingSafeEqual(Buffer.from(got), Buffer.from(secret)))
    throw new ApiError("UNAUTHORIZED", "Bad cron secret");
  const r = (await getDb().execute(sql`delete from images where created_at < now() - interval '30 days' and not consent_for_training`)) as unknown as { count?: number };
  return NextResponse.json({ deleted: r.count ?? null });
});

export const GET = purge;
export const POST = purge;
