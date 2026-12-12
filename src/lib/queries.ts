import "server-only";
import { and, desc, eq, sql, type SQL } from "drizzle-orm";
import { getDb, schema as s } from "./db";

// drizzle's execute() returns an array (postgres-js) or {rows} (PGlite).
async function q<T>(query: SQL): Promise<T[]> {
  const r = (await getDb().execute(query)) as unknown;
  return (Array.isArray(r) ? r : (r as { rows: T[] }).rows) as T[];
}

export async function getSociety(id: string) {
  const [row] = await getDb().select().from(s.societies).where(eq(s.societies.id, id));
  return row ?? null;
}

export type Range = "7d" | "30d";
const days = (r: Range) => (r === "7d" ? 7 : 30);

export async function dashboard(societyId: string, range: Range, now = new Date()) {
  const since = new Date(now.getTime() - days(range) * 86400000);
  const inRange = sql`h.society_id = ${societyId} and sc.captured_at >= ${since.toISOString()} and sc.captured_at <= ${now.toISOString()}`;
  const win = await dashboardWindow(societyId, since, new Date(now.getTime() + 1));
  const since8w = new Date(now.getTime() - 56 * 86400000);
  const trend = await q<{ week: string; scans: number; pct_segregated: number; mean_score: number }>(sql`
    select to_char(date_trunc('week', sc.captured_at), 'YYYY-MM-DD') as week, count(*)::int as scans,
           (100.0 * count(*) filter (where sc.segregated) / count(*))::float8 as pct_segregated,
           avg(sc.final_score)::float8 as mean_score
    from scans sc join households h on h.id = sc.household_id
    where h.society_id = ${societyId} and sc.captured_at >= ${since8w.toISOString()} and sc.captured_at <= ${now.toISOString()}
    group by 1 order by 1`);

  const since30 = new Date(now.getTime() - 30 * 86400000);
  const flatsNeedingHelp = await q<{ household_id: string; flat_label: string; token: string; scans: number; mean_score: number; pct_segregated: number }>(sql`
    select h.id as household_id, h.flat_label, h.token, count(*)::int as scans, avg(sc.final_score)::float8 as mean_score,
           (100.0 * count(*) filter (where sc.segregated) / count(*))::float8 as pct_segregated
    from scans sc join households h on h.id = sc.household_id
    where h.society_id = ${societyId} and sc.captured_at >= ${since30.toISOString()} and sc.captured_at <= ${now.toISOString()}
    group by h.id, h.flat_label, h.token order by mean_score asc, h.flat_label limit 10`);

  const coverage = await q<{ day: string; scans: number }>(sql`
    select to_char(sc.captured_at at time zone 'Asia/Kolkata', 'YYYY-MM-DD') as day, count(*)::int as scans
    from scans sc join households h on h.id = sc.household_id where ${inRange} group by 1 order by 1`);

  return {
    range,
    kpis: win.kpis,
    contaminationByStream: win.contaminationByStream,
    topMisplaced: win.topMisplaced.slice(0, 5),
    trend,
    flatsNeedingHelp,
    coverage,
  };
}
export type Dashboard = Awaited<ReturnType<typeof dashboard>>;

export async function monthReport(societyId: string, month: string) {
  const start = new Date(`${month}-01T00:00:00+05:30`);
  const end = new Date(start);
  end.setMonth(end.getMonth() + 1);
  const span = Math.round((end.getTime() - start.getTime()) / 86400000);
  // Reuse the dashboard aggregates anchored at month end with a month-long window.
  const d = await dashboardWindow(societyId, start, end);
  return { month, start: start.toISOString(), end: end.toISOString(), days: span, ...d };
}

async function dashboardWindow(societyId: string, start: Date, end: Date) {
  const w = sql`h.society_id = ${societyId} and sc.captured_at >= ${start.toISOString()} and sc.captured_at < ${end.toISOString()}`;
  const [k] = await q<{ scans: number; segregated: number; mean_score: number | null; inr_recoverable: number; inr_at_risk: number; flats: number; review: number }>(sql`
    select count(*)::int as scans, count(*) filter (where sc.segregated)::int as segregated, avg(sc.final_score)::float8 as mean_score,
           count(*) filter (where sc.needs_review)::int as review,
           coalesce(sum(sc.inr_recoverable),0)::float8 as inr_recoverable, coalesce(sum(sc.inr_at_risk),0)::float8 as inr_at_risk,
           count(distinct sc.household_id)::int as flats
    from scans sc join households h on h.id = sc.household_id where ${w}`);
  const byStream = await q<{ stream: string; scans: number; contaminated: number }>(sql`
    select sc.declared_stream as stream, count(*)::int as scans, count(*) filter (where not sc.segregated)::int as contaminated
    from scans sc join households h on h.id = sc.household_id where ${w} group by 1 order by 1`);
  const [special] = await q<{ n: number }>(sql`
    select count(*)::int as n from detections d join scans sc on sc.id = d.scan_id join households h on h.id = sc.household_id
    where ${w} and d.stream = 'special_care' and not d.superseded and sc.declared_stream <> 'special_care'`);
  const topMisplaced = await q<{ label: string; stream: string; n: number }>(sql`
    select d.label, d.stream::text as stream, count(*)::int as n from detections d join scans sc on sc.id = d.scan_id join households h on h.id = sc.household_id
    where ${w} and d.misplaced and not d.superseded group by 1, 2 order by n desc, d.label limit 8`);
  const weekly = await q<{ week: string; scans: number; pct_segregated: number }>(sql`
    select to_char(date_trunc('week', sc.captured_at), 'YYYY-MM-DD') as week, count(*)::int as scans,
           (100.0 * count(*) filter (where sc.segregated) / count(*))::float8 as pct_segregated
    from scans sc join households h on h.id = sc.household_id where ${w} group by 1 order by 1`);
  const flats = await q<{ flat_label: string; scans: number; mean_score: number; pct_segregated: number }>(sql`
    select h.flat_label, count(*)::int as scans, avg(sc.final_score)::float8 as mean_score,
           (100.0 * count(*) filter (where sc.segregated) / count(*))::float8 as pct_segregated
    from scans sc join households h on h.id = sc.household_id where ${w} group by h.flat_label order by mean_score asc, h.flat_label limit 10`);
  const [hh] = await q<{ n: number }>(sql`select count(*)::int as n from households where society_id = ${societyId}`);
  return {
    kpis: {
      scans: k.scans, pctSegregated: k.scans ? (100 * k.segregated) / k.scans : null, meanScore: k.mean_score,
      inrRecoverable: k.inr_recoverable, inrAtRisk: k.inr_at_risk, specialCareIntercepted: special.n, flatsScanned: k.flats, flatsTotal: hh.n, needsReview: k.review,
    },
    contaminationByStream: byStream.map((r) => ({ stream: r.stream, scans: r.scans, pctContaminated: (100 * r.contaminated) / r.scans })),
    topMisplaced, weekly, flats,
  };
}

export async function householdCard(token: string) {
  const db = getDb();
  const [row] = await db.select({ h: s.households, soc: s.societies }).from(s.households)
    .innerJoin(s.societies, eq(s.households.societyId, s.societies.id)).where(eq(s.households.token, token));
  if (!row) return null;
  const latest = await db.select().from(s.scans).where(eq(s.scans.householdId, row.h.id)).orderBy(desc(s.scans.capturedAt)).limit(5);
  const ids = latest.map((x) => x.id);
  const dets = ids.length
    ? await db.select().from(s.detections).where(and(sql`${s.detections.scanId} in ${ids}`, eq(s.detections.superseded, false)))
    : [];
  const trend = await q<{ week: string; scans: number; mean_score: number; pct_segregated: number }>(sql`
    select to_char(date_trunc('week', captured_at), 'YYYY-MM-DD') as week, count(*)::int as scans, avg(final_score)::float8 as mean_score,
           (100.0 * count(*) filter (where segregated) / count(*))::float8 as pct_segregated
    from scans where household_id = ${row.h.id} and captured_at >= now() - interval '56 days' group by 1 order by 1`);
  return {
    flatLabel: row.h.flatLabel,
    language: row.h.language,
    society: { name: row.soc.name, isDemo: row.soc.isDemo, rulesPackId: row.soc.rulesPackId },
    latest: latest.map((sc) => ({
      scanId: sc.id, capturedAt: sc.capturedAt.toISOString(), declaredStream: sc.declaredStream, score: sc.finalScore, grade: sc.grade,
      segregated: sc.segregated, inrAtRisk: sc.inrAtRisk, inrRecoverable: sc.inrRecoverable, hasImage: !!sc.imageId, isSynthetic: sc.isSynthetic,
      items: dets.filter((d) => d.scanId === sc.id).map((d) => ({ label: d.label, stream: d.stream, misplaced: d.misplaced, bbox: d.bbox, needsHuman: d.needsHuman })),
    })),
    trend,
  };
}
export type HouseholdCard = NonNullable<Awaited<ReturnType<typeof householdCard>>>;

export async function impactStats() {
  // Public aggregates only (no PII). Real (non-synthetic) scans and demo data reported separately.
  const rows = await q<{ synthetic: boolean; scans: number; households: number; societies: number; segregated: number; special: number; vlm_ok: number; vlm_in: number; vlm_out: number; vlm_n: number }>(sql`
    select (sc.is_synthetic or so.is_demo) as synthetic, count(*)::int as scans, count(distinct sc.household_id)::int as households,
           count(distinct h.society_id)::int as societies, count(*) filter (where sc.segregated)::int as segregated,
           (select count(*)::int from detections d join scans s2 on s2.id = d.scan_id join households h2 on h2.id = s2.household_id join societies so2 on so2.id = h2.society_id where (s2.is_synthetic or so2.is_demo) = (sc.is_synthetic or so.is_demo) and d.stream = 'special_care' and s2.declared_stream <> 'special_care' and not d.superseded) as special,
           count(*) filter (where sc.vlm_status = 'ok')::int as vlm_ok,
           coalesce(sum(sc.vlm_input_tokens),0)::int as vlm_in, coalesce(sum(sc.vlm_output_tokens),0)::int as vlm_out,
           count(sc.vlm_input_tokens)::int as vlm_n
    from scans sc join households h on h.id = sc.household_id join societies so on so.id = h.society_id
    group by (sc.is_synthetic or so.is_demo)`);
  const latency = await q<{ p50: number | null; p95: number | null; d50: number | null }>(sql`
    select percentile_cont(0.5) within group (order by (sc.latency_ms->>'server')::float8) as p50,
           percentile_cont(0.95) within group (order by (sc.latency_ms->>'server')::float8) as p95,
           percentile_cont(0.5) within group (order by (sc.latency_ms->>'detector')::float8) as d50
    from scans sc join households h on h.id = sc.household_id join societies so on so.id = h.society_id
    where not sc.is_synthetic and not so.is_demo and sc.latency_ms ? 'server'`);
  const [mv] = await getDb().select().from(s.modelVersions).orderBy(desc(s.modelVersions.createdAt)).limit(1);
  return {
    real: rows.find((r) => !r.synthetic) ?? null,
    synthetic: rows.find((r) => r.synthetic) ?? null,
    latency: latency[0] ?? null,
    model: mv ?? null,
  };
}
