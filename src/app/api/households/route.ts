import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, schema as s } from "@/lib/db";
import { requireRole } from "@/lib/guard";
import { ApiError, handle } from "@/lib/http";

// Flats of the signed-in collector's/manager's society — manual fallback when a QR can't be read, and offline cache.
export const GET = handle(async () => {
  const session = await requireRole("collector", "manager");
  if (!session.societyId) throw new ApiError("FORBIDDEN", "No society");
  const rows = await getDb().select({ token: s.households.token, flatLabel: s.households.flatLabel, language: s.households.language })
    .from(s.households).where(eq(s.households.societyId, session.societyId)).orderBy(asc(s.households.flatLabel));
  return NextResponse.json({ households: rows });
});
