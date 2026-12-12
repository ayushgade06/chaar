import type { Metadata } from "next";
import { IN_SWM_2026, LANGS, STREAMS } from "@rules/catalog";
import { SiteFooter, SiteHeader } from "@/components/site";
import { STREAM_STYLE, StreamIcon } from "@/components/stream";
import { Eyebrow, inr } from "@/components/ui";
import { LANG_NAMES } from "@/lib/i18n";

export const metadata: Metadata = { title: "The four streams — rules", description: "What goes in which bag under India's Solid Waste Management Rules 2026, in English, Hindi and Marathi." };

export default function RulesPage() {
  const p = IN_SWM_2026;
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-5 py-12">
        <Eyebrow>Rules pack {p.id} · v{p.version} · in force from {p.effectiveFrom}</Eyebrow>
        <h1 className="mt-2 max-w-3xl font-display text-4xl font-extrabold tracking-tight sm:text-5xl" style={{ fontStretch: "106%" }}>Four bags. Every item has one home.</h1>
        <p className="mt-3 max-w-2xl text-lg text-ink-2">This is exactly the table Chaar scores against. It is data, not code — a new city&apos;s rules are a new pack.</p>

        <div className="mt-10 space-y-10">
          {STREAMS.map((st) => {
            const items = p.items.filter((i) => i.stream === st);
            return (
              <section key={st} aria-labelledby={`h-${st}`} className="scroll-mt-20" id={st}>
                <div className={`relative flex flex-wrap items-end gap-x-6 gap-y-1 overflow-hidden rounded-xl px-5 py-4 ${STREAM_STYLE[st].bg} ${STREAM_STYLE[st].text}`}>
                  {st === "special_care" && <span className="hazard absolute inset-x-0 top-0 h-2" aria-hidden />}
                  <StreamIcon stream={st} className="size-8" />
                  <h2 id={`h-${st}`} className="font-display text-3xl font-extrabold" style={{ fontStretch: "110%" }}>{p.streams[st].name.en}</h2>
                  <span lang="hi" className="text-xl font-semibold opacity-90">{p.streams[st].name.hi}</span>
                  <span lang="mr" className="text-xl font-semibold opacity-90">{p.streams[st].name.mr}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="mt-2 w-full min-w-[720px] text-sm">
                    <thead><tr className="border-b border-line text-left text-xs text-ink-3">
                      {LANGS.map((l) => <th key={l} className="px-2 py-2 font-medium">{LANG_NAMES[l]}</th>)}
                      <th className="px-2 font-medium">If found elsewhere</th>
                      <th className="px-2 text-right font-medium">Scrap value</th>
                    </tr></thead>
                    <tbody className="divide-y divide-line/60">
                      {items.map((i) => (
                        <tr key={i.label} className="align-top">
                          <td className="px-2 py-2.5 font-semibold">{i.name.en}<div className="font-mono text-[10px] font-normal text-ink-3">{i.label}</div></td>
                          <td lang="hi" className="px-2 py-2.5">{i.name.hi}</td>
                          <td lang="mr" className="px-2 py-2.5">{i.name.mr}</td>
                          <td className="max-w-sm px-2 py-2.5 text-ink-2">{i.fix.en}</td>
                          <td className="px-2 py-2.5 text-right tnum text-ink-2">{i.recyclable && i.rateInrPerKg ? `${inr(i.rateInrPerKg)}/kg` : i.stream === "dry" ? "not recyclable" : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>

        <section id="scoring" className="mt-14 grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold">How a bag is scored</h2>
            <p className="mt-2 text-ink-2">Every bag starts at 100. Each item that belongs to a different stream than the bag it is in costs points:</p>
            <ul className="mt-3 divide-y divide-line rounded-xl bg-white ring-1 ring-line">
              {[
                ["Special-care item in any other bag", p.penalties.special_care_elsewhere],
                ["Sanitary item in a wet or dry bag", p.penalties.sanitary_in_wet_or_dry],
                ["Wet item in the dry bag (spoils recyclables)", p.penalties.wet_in_dry],
                ["Dry item in the wet bag", p.penalties.dry_in_wet],
                ["Any other mismatch", p.penalties.other],
              ].map(([a, b]) => <li key={a as string} className="flex justify-between px-4 py-2.5"><span>{a}</span><b className="tnum text-sanitary">−{b}</b></li>)}
            </ul>
            <p className="mt-3 text-sm text-ink-3">Grades: A ≥ 90 · B ≥ 70 · C ≥ 40 · D below. Items the AI is unsure about are flagged “needs a check” and <b>never</b> penalised.</p>
          </div>
          <div id="sources">
            <h2 className="font-display text-2xl font-bold">Sources &amp; caveats</h2>
            <ul className="mt-3 space-y-2 text-sm text-ink-2">
              {p.sourceUrls.map((u) => <li key={u}><a className="break-all underline" href={u} target="_blank" rel="noopener">{u}</a></li>)}
              <li>Scrap rates: {p.rateSource}, retrieved {p.rateDate}. Rupee figures are estimates from average item weight × rate.</li>
              <li>{p.translationStatus}.</li>
              <li>Item-to-stream mapping follows the four-stream definitions in the Rules; local bodies may publish finer guidance, which a pack update can encode.</li>
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
