import "server-only";
import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export type ErrorCode =
  | "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "VALIDATION" | "PAYLOAD_TOO_LARGE" | "RATE_LIMITED" | "UPSTREAM" | "INTERNAL";
const STATUS: Record<ErrorCode, number> = {
  UNAUTHORIZED: 401, FORBIDDEN: 403, NOT_FOUND: 404, VALIDATION: 422, PAYLOAD_TOO_LARGE: 413, RATE_LIMITED: 429, UPSTREAM: 502, INTERNAL: 500,
};

export class ApiError extends Error {
  constructor(public code: ErrorCode, message: string) {
    super(message);
  }
}

export const apiError = (code: ErrorCode, message: string) =>
  NextResponse.json({ error: { code, message } }, { status: STATUS[code] });

export const zodMessage = (e: ZodError) => e.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; ");

/** Wrap a route handler: ApiError → JSON error, anything else → 500 without leaking internals. */
export function handle<A extends unknown[]>(fn: (...a: A) => Promise<Response>) {
  return async (...a: A): Promise<Response> => {
    try {
      return await fn(...a);
    } catch (e) {
      if (e instanceof ApiError) return apiError(e.code, e.message);
      console.error(JSON.stringify({ evt: "route_error", msg: (e as Error).message, stack: (e as Error).stack?.split("\n").slice(0, 4) }));
      return apiError("INTERNAL", "Something went wrong. Please try again.");
    }
  };
}

// ponytail: in-memory fixed-window limiter, per process. Fine for one instance;
// move to a DB/Redis counter if the app runs on several instances.
const buckets = new Map<string, { n: number; reset: number }>();
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { n: 1, reset: now + windowMs });
    if (buckets.size > 10_000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    return;
  }
  if (++b.n > max) throw new ApiError("RATE_LIMITED", "Too many requests. Please wait a minute.");
}

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
