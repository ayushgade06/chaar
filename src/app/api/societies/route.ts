import { asc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, schema as s } from "@/lib/db";
import { handle } from "@/lib/http";

// Public: society names for the sign-in picker (no PII).
export const GET = handle(async () => {
  const rows = await getDb().select({ id: s.societies.id, name: s.societies.name, city: s.societies.city, isDemo: s.societies.isDemo })
    .from(s.societies).orderBy(asc(s.societies.createdAt));
  return NextResponse.json({ societies: rows });
});
