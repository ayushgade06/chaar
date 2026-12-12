import "server-only";
import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../../db/schema";

export type DB = ReturnType<typeof drizzlePg<typeof schema>>;

const g = globalThis as unknown as { __chaarDb?: DB };

function create(): DB {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const client = postgres(url, { max: 5, prepare: false, idle_timeout: 20 });
  return drizzlePg(client, { schema });
}

// Tests inject a PGlite-backed instance via setDb().
export function getDb(): DB {
  return (g.__chaarDb ??= create());
}
export function setDb(db: DB) {
  g.__chaarDb = db;
}
export { schema };
