import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight, TriangleAlert } from "lucide-react";
import { CoverageChart, StreamContamination, TrendChart } from "@/components/manage/charts";
import { ManagerShell } from "@/components/manage/shell";
import { StreamDot } from "@/components/stream";
import { Card, Eyebrow, Skeleton, inr, pct } from "@/components/ui";
import { managerSociety } from "@/lib/manager-page";
import { dashboard, type Range } from "@/lib/queries";
import { itemName, type Stream } from "@rules/catalog";

export const metadata: Metadata = { title: "Society dashboard" };

export default function Page(props: PageProps<"/s/[id]">) {
  return (
    <Suspense fallback={<DashSkeleton />}>
      <Dashboard {...props} />
    </Suspense>
  );
}

async function Dashboard({ params, searchParams }: PageProps<"/s/[id]">) {
  const { id } = await params;
  const range: Range = (await searchParams).range === "7d" ? "7d" : "30d";
  const soc = await managerSociety(id, `/s/${id}`);
  const d = await dashboard(id, range);
  const k = d.kpis;

  return (
    <ManagerShell societyId={id} name={soc.name} isDemo={soc.isDemo} active="dashboard">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Eyebrow>{soc.city} · rules pack {soc.rulesPackId}</Eyebrow>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight" style={{ fontStretch: "104%" }}>Segregation compliance</h1>
        </div>
        <div className="flex rounded-lg bg-paper-2 p-0.5 ring-1 ring-line" role="group" aria-label="Range">
          {(["7d", "30d"] as const).map((r) => (
            <Link key={r} href={`/s/${id}?range=${r}`} aria-current={range === r ? "true" : undefined} scroll={false}
              className={`rounded-md px-3 py-1.5 text-sm font-semibold ${range === r ? "bg-white shadow-card" : "text-ink-3"}`}>{r === "7d" ? "7 days" : "30 days"}</Link>
          ))}
        </div>
      </div>

      {/* KPI strip */}
      <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-line ring-1 ring-line md:grid-cols-3 lg:grid-cols-6">
        <Kpi label="Bags fully segregated" value={pct(k.pctSegregated)} big tone={k.pctSegregated != null && k.pctSegregated >= 70 ? "ok" : "bad"} sub={`${k.scans.toLocaleString("en-IN")} bags checked`} />
        <Kpi label="Mean bag score" value={k.meanScore == null ? "—" : Math.round(k.meanScore).toString()} sub="out of 100" />
        <Kpi label="Special-care intercepted" value={k.specialCareIntercepted.toString()} sub="batteries, medicines… caught in other bags" tone={k.specialCareIntercepted ? "warn" : undefined} />
        <Kpi label="₹ recoverable" value={inr(k.inrRecoverable)} sub="dry recyclables (estimate)" />
        <Kpi label="₹ at risk" value={inr(k.inrAtRisk)} sub="in contaminated dry bags" tone={k.inrAtRisk > 0 ? "bad" : undefined} />
        <Kpi label="Flats covered" value={`${k.flatsScanned}`} sub={`in the last ${range === "7d" ? "7" : "30"} days`} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <PanelTitle title="Weekly trend" hint="% bags fully segregated (green) and mean score (dashed), last 8 weeks" />
          <TrendChart data={d.trend} />
        </Card>
        <Card className="p-5">
          <PanelTitle title="Contamination by bag" hint="Share of each declared bag with a misplaced item" />
          <StreamContamination data={d.contaminationByStream} />
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <PanelTitle title="Most misplaced items" hint="What to target in the next awareness drive" />
          {d.topMisplaced.length ? (
            <ol className="mt-3 space-y-2">
              {d.topMisplaced.map((t, i) => {
                const max = d.topMisplaced[0].n;
                return (
                  <li key={t.label} className="flex items-center gap-3">
                    <span className="w-4 text-xs text-ink-3 tnum">{i + 1}</span>
                    <StreamDot stream={t.stream as Stream} />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between text-sm"><span className="font-medium">{itemName(t.label, "en")}</span><span className="tnum text-ink-2">{t.n}</span></div>
                      <div className="mt-1 h-1.5 rounded-full bg-paper-2"><div className="h-full rounded-full bg-ink/70" style={{ width: `${(t.n / max) * 100}%` }} /></div>
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : <p className="mt-3 text-sm text-ink-3">No misplaced items in this period.</p>}
        </Card>
        <Card className="p-5">
          <PanelTitle title="Flats needing help" hint="Lowest 30-day average score — share their card, or visit" />
          {d.flatsNeedingHelp.length ? (
            <table className="mt-2 w-full text-sm">
              <thead><tr className="text-left text-xs text-ink-3"><th className="py-1.5 font-medium">Flat</th><th className="font-medium">Bags</th><th className="font-medium">Segregated</th><th className="text-right font-medium">Avg score</th><th /></tr></thead>
              <tbody className="divide-y divide-line/70">
                {d.flatsNeedingHelp.map((f) => (
                  <tr key={f.household_id}>
                    <td className="py-2 font-semibold tnum">{f.flat_label}</td>
                    <td className="tnum text-ink-2">{f.scans}</td>
                    <td className="tnum text-ink-2">{pct(f.pct_segregated)}</td>
                    <td className={`text-right font-semibold tnum ${f.mean_score < 70 ? "text-sanitary" : ""}`}>{Math.round(f.mean_score)}</td>
                    <td className="text-right"><Link href={`/h/${f.token}`} className="inline-flex items-center text-xs font-semibold text-ink-2 hover:text-ink" aria-label={`Card for ${f.flat_label}`}>Card <ArrowUpRight className="size-3.5" /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="mt-3 text-sm text-ink-3">No scans in the last 30 days.</p>}
        </Card>
      </div>

      <Card className="mt-5 p-5">
        <PanelTitle title="Collector coverage" hint="Bags checked per day" />
        <CoverageChart data={d.coverage} />
      </Card>

      {k.needsReview > 0 && (
        <p className="mt-4 flex items-center gap-2 text-sm text-ink-2"><TriangleAlert className="size-4 text-warn" />{k.needsReview} bag{k.needsReview > 1 ? "s" : ""} had an item the AI wasn&apos;t sure about; they are not penalised until checked.</p>
      )}
    </ManagerShell>
  );
}

function Kpi({ label, value, sub, big, tone }: { label: string; value: string; sub?: string; big?: boolean; tone?: "ok" | "bad" | "warn" }) {
  const c = tone === "ok" ? "text-wet" : tone === "bad" ? "text-sanitary" : tone === "warn" ? "text-[#8a6400]" : "text-ink";
  return (
    <div className="bg-paper p-4">
      <div className="text-xs font-medium text-ink-3">{label}</div>
      <div className={`mt-1.5 font-display font-extrabold tnum leading-none ${big ? "text-4xl" : "text-[28px]"} ${c}`} style={{ fontStretch: "104%" }}>{value}</div>
      {sub && <div className="mt-1.5 text-[11px] leading-snug text-ink-3">{sub}</div>}
    </div>
  );
}

function PanelTitle({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="mb-2">
      <h2 className="font-semibold">{title}</h2>
      <p className="text-xs text-ink-3">{hint}</p>
    </div>
  );
}

function DashSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-5 py-20">
      <Skeleton className="h-9 w-72" />
      <Skeleton className="h-28" />
      <div className="grid gap-5 lg:grid-cols-3"><Skeleton className="h-72 lg:col-span-2" /><Skeleton className="h-72" /></div>
    </div>
  );
}
