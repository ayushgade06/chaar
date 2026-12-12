import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, schema as s } from "@/lib/db";
import { requireRole } from "@/lib/guard";
import { ApiError, handle } from "@/lib/http";

export const GET = handle(async (req: Request) => {
  const session = await requireRole("collector", "manager", "superadmin");
  const token = new URL(req.url).searchParams.get("token") ?? "";
  if (!/^[A-Za-z0-9_-]{22}$/.test(token)) throw new ApiError("VALIDATION", "token: invalid format");
  const [h] = await getDb().select().from(s.households).where(eq(s.households.token, token));
  if (!h) throw new ApiError("NOT_FOUND", "Unknown door QR");
  if (session.role !== "superadmin" && h.societyId !== session.societyId) throw new ApiError("FORBIDDEN", "This flat belongs to another society");
  return NextResponse.json({ householdId: h.id, flatLabel: h.flatLabel, language: h.language });
});
