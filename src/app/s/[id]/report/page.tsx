import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { itemName, IN_SWM_2026, RULES_PACKS, type Stream } from "@rules/catalog";
import { Mark } from "@/components/logo";
import { ManagerShell } from "@/components/manage/shell";
import { PrintButton } from "@/components/print-button";
import { StreamDot, streamName } from "@/components/stream";
import { Skeleton, inr, pct } from "@/components/ui";
import { managerSociety } from "@/lib/manager-page";
import { monthReport } from "@/lib/queries";

export const metadata: Metadata = { title: "Monthly compliance report" };

const istMonth = (d: Date) => new Date(d.getTime() + 5.5 * 3600000).toISOString().slice(0, 7);

export default function Page(props: PageProps<"/s/[id]/report">) {
  return <Suspense fallback={<div className="mx-auto w-full max-w-4xl p-5"><Skeleton className="h-[60vh]" /></div>}><Report {...props} /></Suspense>;
}

async function Report({ params, searchParams }: PageProps<"/s/[id]/report">) {
  const { id } = await params;
  const sp = await searchParams;
  await io(); // "this month" is per request, not baked into the static shell
  const now = new Date();
  const month = typeof sp.month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(sp.month) ? sp.month : istMonth(now);
  const soc = await managerSociety(id, `/s/${id}/report`);
  const r = await monthReport(id, month);
  const pack = RULES_PACKS[soc.rulesPackId] ?? IN_SWM_2026;
  const months = Array.from({ length: 6 }, (_, i) => istMonth(new Date(now.getFullYear(), now.getMonth() - i, 15)));
  const label = (m: string) => new Date(`${m}-15`).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const k = r.kpis;

  return (
    <ManagerShell societyId={id} name={soc.name} isDemo={soc.isDemo} active="report">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1">
          {months.map((m) => (
            <Link key={m} href={`/s/${id}/report?month=${m}`} className={`rounded-md px-3 py-1.5 text-sm font-medium ${m === month ? "bg-ink text-paper" : "bg-paper-2 text-ink-2 hover:bg-paper-3"}`}>{label(m)}</Link>
          ))}
        </div>
        <PrintButton />
      </div>

      <article className="mx-auto w-full max-w-[190mm] rounded-xl bg-white p-8 ring-1 ring-line print:max-w-none print:rounded-none print:p-0 print:ring-0">
        <header className="flex items-start justify-between border-b-2 border-ink pb-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-ink-3">Monthly segregation compliance record</div>
            <h1 className="mt-1 font-display text-2xl font-extrabold">{soc.name}</h1>
            <div className="text-sm text-ink-2">{soc.city} · {label(month)} · {r.days} days</div>
          </div>
          <div className="flex items-center gap-2"><Mark size={30} /><span className="font-display text-lg font-bold">Chaar</span></div>
        </header>
        {soc.isDemo && <p className="mt-3 rounded bg-special-soft px-3 py-1.5 text-xs font-semibold">SYNTHETIC DEMO DATA — not a record of a real society.</p>}

        <section className="mt-5 grid grid-cols-4 gap-3">
          {[
            ["Bags checked", k.scans.toLocaleString("en-IN"), `${k.flatsScanned} of ${k.flatsTotal} flats`],
            ["Fully segregated", pct(k.pctSegregated), "bags with no misplaced item"],
            ["Special-care intercepted", String(k.specialCareIntercepted), "items found in other bags"],
            ["Dry-waste value at risk", inr(k.inrAtRisk), `of ${inr(k.inrRecoverable)} recoverable (est.)`],
          ].map(([a, b, c]) => (
            <div key={a} className="rounded-lg border border-line p-3">
              <div className="text-[11px] text-ink-3">{a}</div>
              <div className="mt-1 font-display text-2xl font-extrabold tnum">{b}</div>
              <div className="text-[10px] text-ink-3">{c}</div>
            </div>
          ))}
        </section>

        <div className="mt-6 grid grid-cols-2 gap-6">
          <section>
            <h2 className="text-sm font-bold">By declared bag</h2>
            <table className="mt-2 w-full text-sm">
              <thead><tr className="border-b border-line text-left text-[11px] text-ink-3"><th className="py-1 font-medium">Bag</th><th className="font-medium">Bags</th><th className="text-right font-medium">With misplaced item</th></tr></thead>
              <tbody>
                {r.contaminationByStream.map((c) => (
                  <tr key={c.stream} className="border-b border-line/60"><td className="py-1.5"><span className="inline-flex items-center gap-2"><StreamDot stream={c.stream as Stream} />{streamName(c.stream as Stream)}</span></td><td className="tnum">{c.scans}</td><td className="text-right tnum">{pct(c.pctContaminated)}</td></tr>
                ))}
              </tbody>
            </table>
            {!r.contaminationByStream.length && <p className="mt-2 text-sm text-ink-3">No scans this month.</p>}

            <h2 className="mt-5 text-sm font-bold">Weekly trend</h2>
            <div className="mt-2 flex h-28 items-end gap-2 border-b border-line">
              {r.weekly.map((w) => (
                <div key={w.week} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[10px] tnum text-ink-2">{Math.round(w.pct_segregated)}%</span>
                  <div className="w-full rounded-t bg-wet" style={{ height: `${Math.max(2, w.pct_segregated * 0.8)}px` }} />
                </div>
              ))}
            </div>
            <div className="flex gap-2">{r.weekly.map((w) => <span key={w.week} className="flex-1 text-center text-[9px] text-ink-3">{new Date(w.week).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>)}</div>
          </section>

          <section>
            <h2 className="text-sm font-bold">Most misplaced items</h2>
            <ol className="mt-2 space-y-1 text-sm">
              {r.topMisplaced.map((t, i) => (
                <li key={t.label} className="flex items-center gap-2 border-b border-line/60 py-1"><span className="w-4 text-ink-3 tnum">{i + 1}</span><StreamDot stream={t.stream as Stream} /><span className="flex-1">{itemName(t.label, "en")}</span><span className="tnum">{t.n}</span></li>
              ))}
            </ol>
            <h2 className="mt-5 text-sm font-bold">Flats to follow up</h2>
            <table className="mt-2 w-full text-sm">
              <thead><tr className="border-b border-line text-left text-[11px] text-ink-3"><th className="py-1 font-medium">Flat</th><th className="font-medium">Bags</th><th className="font-medium">Segregated</th><th className="text-right font-medium">Avg score</th></tr></thead>
              <tbody>{r.flats.map((f) => <tr key={f.flat_label} className="border-b border-line/60"><td className="py-1 font-semibold tnum">{f.flat_label}</td><td className="tnum">{f.scans}</td><td className="tnum">{pct(f.pct_segregated)}</td><td className="text-right tnum">{Math.round(f.mean_score)}</td></tr>)}</tbody>
            </table>
          </section>
        </div>

        <section className="mt-6 break-inside-avoid border-t border-line pt-4 text-[11px] leading-relaxed text-ink-2">
          <h2 className="text-sm font-bold text-ink">Method</h2>
          <p className="mt-1">
            At handover, a collector photographs each bag after scanning the flat&apos;s door QR and recording the declared stream. An on-device detector
            proposes items; uncertain items and a full-photo sweep are verified by a vision-language model, which abstains when unsure (abstained items
            are not penalised). Items are mapped to streams by the rules pack <b>{pack.id} v{pack.version}</b> (effective {pack.effectiveFrom}). A bag is
            “fully segregated” when no item belongs to a different stream. Rupee values are estimates using average item weights and rates from {pack.rateSource} ({pack.rateDate}).
          </p>
          <p className="mt-1">Sources for the rules: {pack.sourceUrls.join(" · ")}</p>
          <p className="mt-2 font-semibold text-ink">Supports record-keeping under the Solid Waste Management Rules 2026; not an official CPCB filing.</p>
        </section>
      </article>
    </ManagerShell>
  );
}
