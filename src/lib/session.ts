import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export type Role = "collector" | "manager" | "superadmin";
export type Session = { role: Role; sub: string; societyId: string | null; name: string };

const COOKIE = "chaar_session";
const key = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (>=32 chars)");
  return new TextEncoder().encode(s);
};

export async function signSession(s: Session): Promise<string> {
  return new SignJWT({ ...s }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("12h").sign(key());
}

export async function readSessionToken(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return { role: payload.role as Role, sub: String(payload.sub), societyId: (payload.societyId as string) ?? null, name: String(payload.name ?? "") };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  return readSessionToken((await cookies()).get(COOKIE)?.value);
}

export async function setSessionCookie(s: Session) {
  (await cookies()).set(COOKIE, await signSession(s), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 12 * 3600,
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(COOKIE);
}

/** Manager of this society, or superadmin. */
export const canManage = (s: Session | null, societyId: string) =>
  !!s && (s.role === "superadmin" || (s.role === "manager" && s.societyId === societyId));
