// npm run db:seed [-- --reset]  — seeds the rules pack, the model version (if
// the exported model exists) and the clearly-labelled synthetic demo society.
import { config } from "dotenv";
import { existsSync, readFileSync } from "node:fs";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import { seedDemoSociety, seedModelVersion, seedRulesPack } from "./seed-lib";

config({ path: ".env.local" });
config();
const client = postgres(process.env.DATABASE_URL!, { max: 1 });
const db = drizzle(client, { schema });

await seedRulesPack(db);
console.log("rules pack seeded");
const mj = "public/models/chaar-det-v1.json";
if (existsSync(mj)) {
  const m = JSON.parse(readFileSync(mj, "utf8"));
  await seedModelVersion(db, { id: m.id, onnxUrl: `/models/${m.id}.onnx`, tauLo: m.tau_lo, tauHi: m.tau_hi, metrics: m.metrics });
  console.log("model version seeded:", m.id);
}
console.log("demo society:", await seedDemoSociety(db, { reset: process.argv.includes("--reset") }));
await client.end();
