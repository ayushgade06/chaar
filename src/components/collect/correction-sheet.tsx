"use client";
import { Search, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { IN_SWM_2026, STREAMS, type Lang } from "@rules/catalog";
import { t } from "@/lib/i18n";
import { StreamIcon, STREAM_STYLE, streamName } from "../stream";

/** Bottom sheet (native <dialog>) to relabel an item in one tap. */
export function CorrectionSheet({
  open, lang, current, suggestions = [], allowRemove, onPick, onClose,
}: { open: boolean; lang: Lang; current?: string; suggestions?: string[]; allowRemove: boolean; onPick: (label: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const m = t(lang);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const items = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return IN_SWM_2026.items.filter((i) => !needle || [i.label, i.name.en, i.name.hi, i.name.mr].some((x) => x.toLowerCase().includes(needle)));
  }, [q]);
  const top = suggestions.filter((l) => l !== current).slice(0, 5);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 mt-auto max-h-[85dvh] w-full max-w-none rounded-t-2xl bg-paper p-0 text-ink shadow-lift backdrop:bg-ink/50 sm:m-auto sm:max-w-lg sm:rounded-2xl"
      lang={lang}
    >
      <div className="sticky top-0 z-10 border-b border-line bg-paper px-4 pt-3 pb-3">
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-line sm:hidden" />
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">{m.fixItem}</h2>
          <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-paper-2" aria-label="Close"><X className="size-5" /></button>
        </div>
        <label className="mt-2 flex h-11 items-center gap-2 rounded-lg bg-white px-3 ring-1 ring-line focus-within:ring-2 focus-within:ring-dry">
          <Search className="size-4 text-ink-3" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={m.search} className="h-full flex-1 bg-transparent outline-none" />
        </label>
      </div>
      <div className="overflow-y-auto px-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {!q && top.length > 0 && (
          <Group title="Likely">
            {top.map((l) => <Row key={l} label={l} lang={lang} onPick={onPick} />)}
          </Group>
        )}
        {STREAMS.map((st) => {
          const list = items.filter((i) => i.stream === st);
          if (!list.length) return null;
          return (
            <Group key={st} title={<span className="inline-flex items-center gap-1.5"><StreamIcon stream={st} className={`size-3.5 ${STREAM_STYLE[st].fg}`} />{streamName(st, lang)}</span>}>
              {list.map((i) => <Row key={i.label} label={i.label} lang={lang} onPick={onPick} active={i.label === current} />)}
            </Group>
          );
        })}
        {allowRemove && (
          <button type="button" onClick={() => onPick("none")} className="mt-2 mb-2 flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left font-semibold text-sanitary hover:bg-sanitary-soft">
            <Trash2 className="size-5" /> {m.removeItem}
          </button>
        )}
      </div>
    </dialog>
  );
}

function Group({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="pt-3">
      <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-3">{title}</div>
      <ul>{children}</ul>
    </div>
  );
}

function Row({ label, lang, onPick, active }: { label: string; lang: Lang; onPick: (l: string) => void; active?: boolean }) {
  const it = IN_SWM_2026.items.find((i) => i.label === label)!;
  const st = STREAM_STYLE[it.stream];
  return (
    <li>
      <button type="button" onClick={() => onPick(label)} className={`flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left hover:bg-paper-2 ${active ? "bg-paper-2" : ""}`}>
        <span className={`grid size-8 place-items-center rounded-md ${st.bg} ${st.text}`}><StreamIcon stream={it.stream} /></span>
        <span className="flex-1 font-medium">{it.name[lang]}</span>
        {active && <span className="text-xs text-ink-3">current</span>}
      </button>
    </li>
  );
}
