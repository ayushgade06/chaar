import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { vlmMode } from "@/lib/vlm";

export async function GET() {
  let db = "ok";
  try {
    await getDb().execute(sql`select 1`);
  } catch {
    db = "error";
  }
  return NextResponse.json({ db, vlm: vlmMode(), version: process.env.npm_package_version ?? "0.1.0" }, { status: db === "ok" ? 200 : 503 });
}
