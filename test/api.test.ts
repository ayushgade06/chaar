// API integration tests: real route handlers, real SQL (PGlite in-memory Postgres + the real migrations),
// real sharp image processing. Only the cookie jar is faked, and the VLM runs in fixture mode (no network).
import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import sharp from "sharp";
import { beforeAll, describe, expect, it, vi } from "vitest";
import * as schema from "../db/schema";
import { DEMO_COLLECTORS, DEMO_MANAGER_PASSCODE, DEMO_SOCIETY_ID, seedDemoSociety, seedRulesPack } from "../db/seed-lib";
import { setDb, type DB } from "@/lib/db";
import { hashSecret, newToken } from "@/lib/secrets";

const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (jar.has(n) ? { name: n, value: jar.get(n)! } : undefined),
    set: (n: string, v: string) => void jar.set(n, v),
    delete: (n: string) => void jar.delete(n),
  }),
  headers: async () => new Headers(),
}));

process.env.SESSION_SECRET = "test-secret-test-secret-test-secret-0123456789";
process.env.VLM_MODE = "fixture";
process.env.SUPERADMIN_PASSCODE = "super-secret-passcode";

let db: DB;
// PGlite returns { rows }; typed as postgres-js here because setDb() takes that type.
const rows = (r: unknown) => (r as { rows: Record<string, unknown>[] }).rows;
const ctx = (params: Record<string, string>) => ({ params: Promise.resolve(params) }) as never;
const json = (url: string, body: unknown, ip = "198.51.100.1") =>
  new Request(`http://t${url}`, { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: JSON.stringify(body) });
let jpeg: Buffer;
let ipN = 0;
const freshIp = () => `203.0.113.${++ipN}`; // auth is rate-limited per IP; each test login looks like a new client
let tokenA101: string;
const OTHER_SOC = "00000000-0000-4000-8000-0000000000ff";
let otherToken: string;

async function loginCollector(pin = DEMO_COLLECTORS[0].pin) {
  jar.clear();
  const { POST } = await import("@/app/api/auth/collector/route");
  return POST(json("/api/auth/collector", { societyId: DEMO_SOCIETY_ID, collectorId: DEMO_COLLECTORS[0].id, pin }, freshIp()));
}
async function loginManager(societyId: string, passcode: string) {
  jar.clear();
  const { POST } = await import("@/app/api/auth/manager/route");
  return POST(json("/api/auth/manager", { societyId, passcode }, freshIp()));
}
function scanForm(meta: Record<string, unknown>, img: Buffer = jpeg, type = "image/jpeg") {
  const fd = new FormData();
  fd.set("image", new Blob([new Uint8Array(img)], { type }), "bag.jpg");
  fd.set("meta", JSON.stringify(meta));
  return new Request("http://t/api/scans", { method: "POST", body: fd, headers: { "x-forwarded-for": "198.51.100.2" } });
}
const meta = (o: Partial<Record<string, unknown>> = {}) => ({
  clientScanId: crypto.randomUUID(), householdToken: tokenA101, declaredStream: "dry", capturedAt: new Date().toISOString(),
  modelVersion: null, detectorRuntime: "wasm", provisionalScore: 80, latencyMs: { detector: 120 },
  detections: [
    { label: "pet_bottle", confidence: 0.92, bbox: [0.1, 0.1, 0.2, 0.3] }, // accepted (≥ τ_hi 0.6)
    { label: "food_waste", confidence: 0.41, bbox: [0.5, 0.5, 0.2, 0.2] }, // uncertain → fixture VLM confirms
    { label: "battery", confidence: 0.1, bbox: [0.8, 0.8, 0.1, 0.1] }, // below τ_lo → dropped
  ],
  ...o,
});

beforeAll(async () => {
  const client = new PGlite();
  const pg = drizzle(client, { schema });
  await migrate(pg, { migrationsFolder: "db/migrations" });
  db = pg as unknown as DB;
  setDb(db);
  await seedRulesPack(db);
  await seedDemoSociety(db, { days: 14 });
  const [h] = await db.select().from(schema.households).where(sql`flat_label = 'A-101'`);
  tokenA101 = h.token;
  await db.insert(schema.societies).values({ id: OTHER_SOC, name: "Other", city: "Pune", rulesPackId: "IN-SWM-2026", managerPasscodeHash: await hashSecret("other-pass-123") });
  otherToken = newToken();
  await db.insert(schema.households).values({ societyId: OTHER_SOC, flatLabel: "X-1", token: otherToken, language: "en" });
  jpeg = await sharp({ create: { width: 800, height: 600, channels: 3, background: { r: 120, g: 140, b: 90 } } }).jpeg().toBuffer();
});

describe("auth", () => {
  it("rejects a wrong PIN and a wrong passcode without setting a cookie", async () => {
    expect((await loginCollector("0000")).status).toBe(401);
    expect(jar.size).toBe(0);
    expect((await loginManager(DEMO_SOCIETY_ID, "nope-nope")).status).toBe(401);
    expect(jar.size).toBe(0);
  });
  it("rejects malformed bodies with 422", async () => {
    const { POST } = await import("@/app/api/auth/collector/route");
    const r = await POST(json("/api/auth/collector", { societyId: "x" }));
    expect(r.status).toBe(422);
  });
  it("signs a collector in", async () => {
    expect((await loginCollector()).status).toBe(200);
    expect(jar.get("chaar_session")).toBeTruthy();
  });
});

describe("scans", () => {
  it("requires a session", async () => {
    jar.clear();
    const { POST } = await import("@/app/api/scans/route");
    expect((await POST(scanForm(meta()))).status).toBe(401);
  });

  it("routes by confidence, verifies uncertain items, scores against the pack, and is idempotent", async () => {
    await loginCollector();
    const { POST } = await import("@/app/api/scans/route");
    const m = meta();
    const r = await POST(scanForm(m));
    expect(r.status).toBe(201);
    const body = await r.json();
    expect(body.items.map((i: { label: string }) => i.label).sort()).toEqual(["food_waste", "pet_bottle"]);
    const food = body.items.find((i: { label: string }) => i.label === "food_waste");
    expect(food).toMatchObject({ source: "vlm_verify", misplaced: true, stream: "wet" });
    expect(body.finalScore).toBe(80); // wet in dry bag: −20
    expect(body.segregated).toBe(false);
    expect(body.vlmStatus).toBe("ok");

    const again = await POST(scanForm(m));
    expect(again.status).toBe(200);
    expect((await again.json()).scanId).toBe(body.scanId);
    const [{ n }] = rows(await db.execute(sql`select count(*)::int as n from scans where client_scan_id = ${m.clientScanId}`)) as { n: number }[];
    expect(n).toBe(1);
  });

  it("validates metadata and image type", async () => {
    await loginCollector();
    const { POST } = await import("@/app/api/scans/route");
    expect((await POST(scanForm(meta({ declaredStream: "plastic" })))).status).toBe(422);
    expect((await POST(scanForm(meta({ householdToken: "short" })))).status).toBe(422);
    const bad = await POST(scanForm(meta(), Buffer.from("not an image"), "text/plain"));
    expect(bad.status).toBeGreaterThanOrEqual(400);
    expect(bad.status).toBeLessThan(500);
  });

  it("refuses a household from another society", async () => {
    await loginCollector();
    const { POST } = await import("@/app/api/scans/route");
    expect((await POST(scanForm(meta({ householdToken: otherToken })))).status).toBe(403);
  });

  it("applies a correction, rescores and records it", async () => {
    await loginCollector();
    const { POST } = await import("@/app/api/scans/route");
    const created = await (await POST(scanForm(meta()))).json();
    const food = created.items.find((i: { label: string }) => i.label === "food_waste");
    const { POST: CORRECT } = await import("@/app/api/scans/[id]/corrections/route");
    const r = await CORRECT(json(`/api/scans/${created.scanId}/corrections`, { detectionId: food.detectionId, newLabel: "milk_pouch" }), ctx({ id: created.scanId }));
    expect(r.status).toBe(200);
    const after = await r.json();
    expect(after.finalScore).toBe(100);
    expect(after.segregated).toBe(true);
    const got = rows(await db.execute(sql`select old_label, new_label from corrections where scan_id = ${created.scanId}`));
    expect(got).toEqual([{ old_label: "food_waste", new_label: "milk_pouch" }]);
    const bad = await CORRECT(json("/x", { newLabel: "none" }), ctx({ id: created.scanId }));
    expect(bad.status).toBe(422);
  });
});

describe("manager isolation", () => {
  it("a manager of another society cannot read the demo dashboard", async () => {
    expect((await loginManager(OTHER_SOC, "other-pass-123")).status).toBe(200);
    const { GET } = await import("@/app/api/societies/[id]/dashboard/route");
    const r = await GET(new Request(`http://t/api/societies/${DEMO_SOCIETY_ID}/dashboard`), ctx({ id: DEMO_SOCIETY_ID }));
    expect(r.status).toBe(403);
  });
  it("a collector cannot read a dashboard or create a society", async () => {
    await loginCollector();
    const { GET } = await import("@/app/api/societies/[id]/dashboard/route");
    expect((await GET(new Request("http://t/d"), ctx({ id: DEMO_SOCIETY_ID }))).status).toBe(403);
    const { POST } = await import("@/app/api/admin/societies/route");
    expect((await POST(json("/api/admin/societies", { name: "Evil", city: "X", passcode: "12345678" }))).status).toBe(403);
  });
});

describe("dashboard", () => {
  it("KPIs match a direct recount of the scans table", async () => {
    expect((await loginManager(DEMO_SOCIETY_ID, DEMO_MANAGER_PASSCODE)).status).toBe(200);
    const { GET } = await import("@/app/api/societies/[id]/dashboard/route");
    const d = await (await GET(new Request(`http://t/d?range=30d`), ctx({ id: DEMO_SOCIETY_ID }))).json();
    const [truth] = rows(await db.execute(sql`
      select count(*)::int as scans, (100.0 * count(*) filter (where s.segregated) / count(*))::float8 as pct
      from scans s join households h on h.id = s.household_id
      where h.society_id = ${DEMO_SOCIETY_ID} and s.captured_at >= now() - interval '30 days'`)) as { scans: number; pct: number }[];
    expect(d.kpis.scans).toBe(truth.scans);
    expect(d.kpis.pctSegregated).toBeCloseTo(truth.pct, 6);
    expect(d.kpis.flatsTotal).toBe(40);
    expect(d.trend.length).toBeGreaterThan(0);
  });
  it("rejects a bad range", async () => {
    await loginManager(DEMO_SOCIETY_ID, DEMO_MANAGER_PASSCODE);
    const { GET } = await import("@/app/api/societies/[id]/dashboard/route");
    const r = await GET(new Request(`http://t/d?range=1y`), ctx({ id: DEMO_SOCIETY_ID }));
    expect(r.status).toBe(422);
  });
});

describe("household card", () => {
  it("returns only that flat, and 404s an unknown token", async () => {
    const { GET } = await import("@/app/api/h/[token]/route");
    const r = await GET(new Request("http://t/h"), ctx({ token: tokenA101 }));
    expect(r.status).toBe(200);
    const c = await r.json();
    expect(c.flatLabel).toBe("A-101");
    expect(c.society.isDemo).toBe(true);
    expect(JSON.stringify(c)).not.toContain("A-102");
    expect((await GET(new Request("http://t/h"), ctx({ token: "A".repeat(22) }))).status).toBe(404);
  });
});

describe("public sandbox", () => {
  it("scores an upload without storing anything", async () => {
    jar.clear();
    const before = rows(await db.execute(sql`select count(*)::int as n from scans`))[0];
    const { POST } = await import("@/app/api/try/route");
    const fd = new FormData();
    fd.set("image", new Blob([new Uint8Array(jpeg)], { type: "image/jpeg" }), "x.jpg");
    fd.set("meta", JSON.stringify({ declaredStream: "wet", modelVersion: null, detections: [{ label: "pet_bottle", confidence: 0.9, bbox: [0.1, 0.1, 0.3, 0.3] }] }));
    const r = await POST(new Request("http://t/api/try", { method: "POST", body: fd, headers: { "x-forwarded-for": "198.51.100.9" } }));
    expect(r.status).toBe(200);
    const v = await r.json();
    expect(v.finalScore).toBe(90); // dry item in wet bag: −10
    const after = rows(await db.execute(sql`select count(*)::int as n from scans`))[0];
    expect(after).toEqual(before);
  });
});

describe("impact", () => {
  it("never counts demo-society scans as real", async () => {
    const { impactStats } = await import("@/lib/queries");
    const st = await impactStats();
    expect(st.real).toBeNull(); // only the demo society has scans in this DB (incl. ones created above)
    expect(st.synthetic!.scans).toBeGreaterThan(0);
    expect(st.synthetic!.special).toBeGreaterThanOrEqual(0);
  });
});
