"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BadgeCheck, CircleHelp, Cpu, RefreshCcw, Sparkles, UserCheck } from "lucide-react";
import { IN_SWM_2026, itemFor, itemName, type Lang, type Stream } from "@rules/catalog";
import { t } from "@/lib/i18n";
import { STREAM_STYLE, StreamBadge, StreamIcon, streamName } from "./stream";
import { inr } from "./ui";

export type UiItem = {
  key: string;
  label: string;
  stream: Stream | null;
  misplaced: boolean;
  needsHuman?: boolean;
  source?: "detector" | "vlm_verify" | "vlm_sweep" | "human";
  bbox: [number, number, number, number] | null;
  confidence?: number | null;
  reason?: string | null;
  detectionId?: string;
  changed?: "verified" | "corrected" | "added" | null;
};

export { itemName };

/** Photo with boxes coloured by each item's TRUE stream (not the bag's). */
export function DetectionOverlay({
  src, items, lang = "en", onPick, scanning,
}: { src: string; items: UiItem[]; lang?: Lang; onPick?: (it: UiItem) => void; scanning?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="relative overflow-hidden rounded-xl bg-ink ring-1 ring-ink/10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="Photo of the waste bag" className="block h-auto w-full select-none" draggable={false} />
      {scanning && !reduce && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-white/25 to-transparent"
          initial={{ top: "-25%" }}
          animate={{ top: "110%" }}
          transition={{ duration: 1.3, repeat: Infinity, ease: "linear" }}
        />
      )}
      <AnimatePresence>
        {items.filter((i) => i.bbox).map((it, idx) => {
          const st = it.stream ? STREAM_STYLE[it.stream] : null;
          const [x, y, w, h] = it.bbox!;
          return (
            <motion.button
              key={it.key}
              type="button"
              onClick={() => onPick?.(it)}
              disabled={!onPick}
              aria-label={`${itemName(it.label, lang)}${it.misplaced ? ` — ${t(lang).misplaced}` : ""}`}
              initial={reduce ? false : { opacity: 0, scale: 1.12 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: reduce ? 0 : idx * 0.15, duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
              className={`absolute rounded-[5px] text-left ${it.misplaced ? "animate-pulse-once" : ""} ${onPick ? "cursor-pointer" : "cursor-default"}`}
              style={{
                left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%`,
                border: `2.5px ${it.needsHuman ? "dashed" : "solid"} ${st?.hex ?? "#ffffff"}`,
                boxShadow: "0 0 0 1px rgb(0 0 0 / 0.35)",
              }}
            >
              <span
                className={`absolute -top-[22px] left-[-2.5px] inline-flex max-w-[180px] items-center gap-1 truncate rounded-t-[4px] rounded-br-[4px] px-1.5 py-[3px] text-[11px] font-semibold leading-none ${
                  st ? `${st.bg} ${st.text}` : "bg-white text-ink"
                } ${it.stream === "special_care" ? "ring-1 ring-ink" : ""}`}
                lang={lang}
              >
                {it.stream && <StreamIcon stream={it.stream} className="size-3" />}
                {it.misplaced && "✕ "}
                {itemName(it.label, lang)}
                {it.needsHuman && <CircleHelp className="size-3" />}
              </span>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

const SOURCE_CHIP = {
  verified: { icon: BadgeCheck, key: "verifiedAi" },
  corrected: { icon: RefreshCcw, key: "correctedAi" },
  added: { icon: Sparkles, key: "addedByAi" },
} as const;

export function ItemRow({ it, declared, lang, onPick }: { it: UiItem; declared: Stream; lang: Lang; onPick?: (it: UiItem) => void }) {
  const m = t(lang);
  const cat = itemFor(IN_SWM_2026, it.label);
  const chip = it.changed ? SOURCE_CHIP[it.changed] : null;
  return (
    <li>
      <button
        type="button"
        disabled={!onPick}
        onClick={() => onPick?.(it)}
        className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${onPick ? "hover:bg-paper-2" : ""} ${
          it.misplaced ? "bg-sanitary-soft/60" : ""
        }`}
      >
        <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-md ${it.stream ? `${STREAM_STYLE[it.stream].bg} ${STREAM_STYLE[it.stream].text}` : "bg-paper-3 text-ink-3"}`}>
          {it.stream ? <StreamIcon stream={it.stream} /> : <CircleHelp className="size-4" />}
        </span>
        <span className="min-w-0 flex-1" lang={lang}>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold">{itemName(it.label, lang)}</span>
            {it.misplaced && it.stream && (
              <span className="text-xs font-semibold text-sanitary">
                {m.wrongBag(streamName(it.stream, lang), streamName(declared, lang))}
              </span>
            )}
          </span>
          {it.misplaced && cat && <span className="mt-0.5 block text-[13px] text-ink-2">{cat.fix[lang]}</span>}
          <span className="mt-1 flex flex-wrap gap-1.5">
            {it.needsHuman && <Chip tone="warn"><CircleHelp className="size-3" />{m.needsCheck}</Chip>}
            {chip && <Chip tone="info"><chip.icon className="size-3" />{m[chip.key]}</Chip>}
            {it.source === "human" && <Chip tone="ok"><UserCheck className="size-3" />{m.byYou}</Chip>}
            {it.source === "detector" && !chip && <Chip><Cpu className="size-3" />{it.confidence != null ? `${Math.round(it.confidence * 100)}%` : "on device"}</Chip>}
          </span>
        </span>
      </button>
    </li>
  );
}

function Chip({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "warn" | "info" | "ok" }) {
  const c = { neutral: "bg-paper-2 text-ink-3", warn: "bg-special-soft text-[#7a5b00]", info: "bg-dry-soft text-dry", ok: "bg-wet-soft text-wet" }[tone];
  return <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium ${c}`}>{children}</span>;
}

const GRADE_TONE: Record<string, string> = { A: "text-wet", B: "text-dry", C: "text-[#9a6b00]", D: "text-sanitary" };

export function ScoreBlock({
  score, grade, segregated, inrAtRisk, inrRecoverable, declared, lang, provisional,
}: { score: number; grade: string; segregated: boolean; inrAtRisk: number; inrRecoverable: number; declared: Stream; lang: Lang; provisional?: boolean }) {
  const m = t(lang);
  return (
    <div className="flex items-stretch gap-4" lang={lang}>
      <div className="flex flex-col justify-center">
        <div className="flex items-baseline gap-1.5">
          <motion.span key={score} initial={{ opacity: 0.3, y: 4 }} animate={{ opacity: 1, y: 0 }} className={`font-display text-6xl font-extrabold tnum leading-none ${GRADE_TONE[grade]}`} style={{ fontStretch: "108%" }}>
            {score}
          </motion.span>
          <span className="text-sm text-ink-3">/100</span>
        </div>
        <div className="mt-1.5 flex items-center gap-2 text-xs">
          <span className={`rounded px-1.5 py-0.5 font-bold ${GRADE_TONE[grade]} bg-paper-2`}>Grade {grade}</span>
          {provisional && <span className="text-ink-3">provisional</span>}
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 border-l border-line pl-4">
        <StreamBadge stream={declared} lang={lang} />
        <div className={`text-sm font-semibold ${segregated ? "text-wet" : "text-sanitary"}`}>{segregated ? m.segregated : m.notSegregated}</div>
        {declared === "dry" && (
          inrAtRisk > 0 ? (
            <div className="text-sm"><span className="font-bold text-sanitary tnum">{inr(inrAtRisk)}</span> <span className="text-ink-2">{m.atRisk}</span> <span className="text-[11px] text-ink-3">({m.estimate})</span></div>
          ) : inrRecoverable > 0 ? (
            <div className="text-sm"><span className="font-bold text-wet tnum">{inr(inrRecoverable)}</span> <span className="text-ink-2">{m.recoverable}</span> <span className="text-[11px] text-ink-3">({m.estimate})</span></div>
          ) : null
        )}
      </div>
    </div>
  );
}

export const RATE_NOTE = `Rupee figures are estimates from ${IN_SWM_2026.rateSource}, rates as of ${IN_SWM_2026.rateDate}, using average item weights.`;
