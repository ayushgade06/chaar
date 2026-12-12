"use client";
import { CheckCircle2, Share2 } from "lucide-react";
import { IN_SWM_2026, LANGS, STREAMS, itemFor, type Lang, type Stream } from "@rules/catalog";
import { LANG_NAMES, t } from "@/lib/i18n";
import { useStored } from "@/lib/use-stored";
import type { HouseholdCard } from "@/lib/queries";
import { Mark } from "./logo";
import { STREAM_STYLE, StreamBadge, StreamIcon, streamName } from "./stream";
import { SyntheticBanner, inr } from "./ui";
import { DetectionOverlay, itemName, RATE_NOTE } from "./verdict";

export function HouseholdCardView({ card, token }: { card: HouseholdCard; token: string }) {
  const [lang, setLang] = useStored<Lang>("chaar.cardLang", card.language, LANGS);
  const m = t(lang);
  const latest = card.latest[0];
  const misplaced = latest?.items.filter((i) => i.misplaced) ?? [];
  const url = typeof location !== "undefined" ? location.href : `/h/${token}`;

  return (
    <div className="mx-auto w-full max-w-md px-5 pt-5 pb-16" lang={lang}>
      <header className="flex items-center gap-2">
        <Mark size={26} />
        <div className="flex-1 leading-tight">
          <div className="font-display text-lg font-bold" style={{ fontStretch: "110%" }}>Chaar</div>
          <div className="text-xs text-ink-3">{card.society.name}</div>
        </div>
        <div className="flex rounded-lg bg-paper-2 p-0.5 ring-1 ring-line" role="group" aria-label={m.language}>
          {LANGS.map((l) => (
            <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}
              className={`h-8 rounded-md px-2.5 text-xs font-semibold ${lang === l ? "bg-white shadow-card" : "text-ink-3"}`}>{LANG_NAMES[l]}</button>
          ))}
        </div>
      </header>

      {card.society.isDemo && <SyntheticBanner className="mt-4 text-xs" />}

      <div className="mt-6">
        <div className="text-sm text-ink-3">Flat</div>
        <h1 className="font-display text-4xl font-extrabold tnum" style={{ fontStretch: "106%" }}>{card.flatLabel}</h1>
        <p className="mt-1 text-ink-2">{m.cardIntro}</p>
      </div>

      {!latest ? (
        <p className="mt-6 rounded-xl bg-paper-2 px-4 py-8 text-center text-ink-2">{m.firstCheck}</p>
      ) : (
        <section className="mt-5 overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" aria-labelledby="latest">
          <div className={`flex items-center justify-between px-4 py-3 ${latest.segregated ? "bg-wet-soft" : "bg-sanitary-soft"}`}>
            <div>
              <div id="latest" className="text-xs font-semibold text-ink-2">{m.yourBag} · {new Date(latest.capturedAt).toLocaleDateString(lang === "en" ? "en-IN" : `${lang}-IN`, { day: "numeric", month: "short" })}</div>
              <div className={`mt-0.5 font-display text-lg font-bold ${latest.segregated ? "text-wet" : "text-sanitary"}`}>{latest.segregated ? m.segregated : m.notSegregated}</div>
            </div>
            <div className="text-right">
              <div className={`font-display text-4xl font-extrabold tnum leading-none ${latest.segregated ? "text-wet" : "text-sanitary"}`}>{latest.score}</div>
              <div className="text-[11px] text-ink-3">{m.scoreOutOf}</div>
            </div>
          </div>
          <div className="space-y-3 p-4">
            <StreamBadge stream={latest.declaredStream} lang={lang} size="md" />
            {latest.hasImage && (
              <DetectionOverlay src={`/api/h/${token}/image/${latest.scanId}`} lang={lang}
                items={latest.items.map((it, i) => ({ key: String(i), label: it.label, stream: it.stream, misplaced: it.misplaced, bbox: it.bbox as [number, number, number, number] | null, needsHuman: it.needsHuman }))} />
            )}
            {misplaced.length ? (
              <div>
                <h2 className="font-display text-base font-bold">{m.howToFix}</h2>
                <ul className="mt-2 space-y-2">
                  {misplaced.map((it, i) => {
                    const cat = itemFor(IN_SWM_2026, it.label);
                    return (
                      <li key={i} className="flex gap-3 rounded-xl bg-paper px-3 py-3 ring-1 ring-line">
                        {it.stream && <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${STREAM_STYLE[it.stream].bg} ${STREAM_STYLE[it.stream].text}`}><StreamIcon stream={it.stream} className="size-5" /></span>}
                        <div className="min-w-0">
                          <div className="font-semibold">{itemName(it.label, lang)} <span className="font-normal text-sanitary">→ {it.stream && streamName(it.stream, lang)}</span></div>
                          {cat && <p className="text-sm text-ink-2">{cat.explain[lang]}</p>}
                          {cat && <p className="mt-1 text-sm font-medium">{cat.fix[lang]}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <p className="flex items-center gap-2 font-medium text-wet"><CheckCircle2 className="size-5" />{m.allGood}</p>
            )}
            {latest.declaredStream === "dry" && latest.inrAtRisk > 0 && (
              <p className="rounded-lg bg-special-soft px-3 py-2 text-sm"><b className="tnum">{inr(latest.inrAtRisk)}</b> {m.atRisk} <span className="text-ink-3">({m.estimate})</span></p>
            )}
          </div>
        </section>
      )}

      {card.trend.length > 0 && (
        <section className="mt-6">
          <h2 className="font-display text-base font-bold">{m.trend}</h2>
          <Sparkline points={card.trend.map((p) => p.pct_segregated)} />
          <div className="mt-1 flex justify-between text-[11px] text-ink-3"><span>{card.trend[0].week}</span><span>% {m.segregated.toLowerCase()}</span><span>{card.trend.at(-1)!.week}</span></div>
        </section>
      )}

      {card.latest.length > 1 && (
        <ul className="mt-5 flex gap-2 overflow-x-auto pb-1">
          {card.latest.slice(1).map((sc) => (
            <li key={sc.scanId} className="min-w-24 rounded-xl bg-white px-3 py-2 ring-1 ring-line">
              <div className="text-[11px] text-ink-3">{new Date(sc.capturedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</div>
              <div className="flex items-center gap-1.5"><StreamIcon stream={sc.declaredStream as Stream} className={`size-3.5 ${STREAM_STYLE[sc.declaredStream as Stream].fg}`} /><b className={`tnum ${sc.segregated ? "text-wet" : "text-sanitary"}`}>{sc.score}</b></div>
            </li>
          ))}
        </ul>
      )}

      <section className="mt-8">
        <h2 className="font-display text-base font-bold">{m.whatGoesWhere}</h2>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {STREAMS.map((st) => (
            <div key={st} className={`rounded-xl p-3 ${STREAM_STYLE[st].soft} ${st === "special_care" ? "hazard-soft ring-1 ring-special/60" : ""}`}>
              <div className={`flex items-center gap-1.5 font-semibold ${STREAM_STYLE[st].fg}`}><StreamIcon stream={st} />{streamName(st, lang)}</div>
              <p className="mt-1 text-[13px] leading-snug text-ink-2">{IN_SWM_2026.streams[st].examples[lang]}</p>
            </div>
          ))}
        </div>
      </section>

      <a href={`https://wa.me/?text=${encodeURIComponent(m.shareText(card.flatLabel, url))}`} target="_blank" rel="noopener"
        className="mt-8 flex h-12 items-center justify-center gap-2 rounded-xl bg-wet font-semibold text-white shadow-card">
        <Share2 className="size-5" />{m.share}
      </a>
      <p className="mt-6 text-[11px] leading-relaxed text-ink-3">{RATE_NOTE} {IN_SWM_2026.translationStatus}. Only waste is photographed; this page shows your flat&apos;s data only.</p>
    </div>
  );
}

function Sparkline({ points }: { points: number[] }) {
  const w = 320, h = 64, pad = 4;
  if (points.length < 2) return <div className="mt-2 text-sm text-ink-3">{Math.round(points[0] ?? 0)}%</div>;
  const xs = points.map((_, i) => pad + (i * (w - 2 * pad)) / (points.length - 1));
  const ys = points.map((p) => h - pad - (p / 100) * (h - 2 * pad));
  const d = xs.map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 h-16 w-full" role="img" aria-label={`Weekly segregation: ${points.map((p) => Math.round(p) + "%").join(", ")}`}>
      <line x1={pad} x2={w - pad} y1={h / 2} y2={h / 2} stroke="#dcd8cc" strokeDasharray="3 4" />
      <path d={`${d} L${xs.at(-1)},${h} L${xs[0]},${h} Z`} fill="#2e9e5b" opacity="0.12" />
      <path d={d} fill="none" stroke="#2e9e5b" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {xs.map((x, i) => <circle key={i} cx={x} cy={ys[i]} r="3" fill="#fff" stroke="#2e9e5b" strokeWidth="2" />)}
    </svg>
  );
}
