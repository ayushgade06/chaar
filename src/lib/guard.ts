import "server-only";
import { ApiError } from "./http";
import { canManage, getSession, type Role, type Session } from "./session";

export async function requireRole(...roles: Role[]): Promise<Session> {
  const s = await getSession();
  if (!s) throw new ApiError("UNAUTHORIZED", "Please sign in");
  if (!roles.includes(s.role)) throw new ApiError("FORBIDDEN", "Not allowed for your role");
  return s;
}

export async function requireManager(societyId: string): Promise<Session> {
  const s = await getSession();
  if (!s) throw new ApiError("UNAUTHORIZED", "Please sign in");
  if (!canManage(s, societyId)) throw new ApiError("FORBIDDEN", "Not your society");
  return s;
}

export const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export function assertUuid(v: string) {
  if (!isUuid(v)) throw new ApiError("NOT_FOUND", "Not found");
}
