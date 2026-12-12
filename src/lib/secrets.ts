// Node stdlib only (scrypt + randomBytes): no bcrypt dependency needed.
import { randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export async function hashSecret(secret: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(secret, salt, 32);
  return ["scrypt", salt.toString("base64url"), key.toString("base64url")].join("$");
}

export async function verifySecret(secret: string, stored: string): Promise<boolean> {
  const [algo, saltB64, keyB64] = stored.split("$");
  if (algo !== "scrypt" || !saltB64 || !keyB64) return false;
  const expected = Buffer.from(keyB64, "base64url");
  const key = await scrypt(secret, Buffer.from(saltB64, "base64url"), expected.length);
  return timingSafeEqual(key, expected);
}

/** 128-bit unguessable token, 22 chars base64url. */
export const newToken = () => randomBytes(16).toString("base64url");
