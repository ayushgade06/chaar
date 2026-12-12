"use client";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft, Camera, CheckCircle2, CloudOff, History, Keyboard, ListPlus, Loader2, LogOut, RefreshCw, ScanLine, Share2, TriangleAlert, Upload,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IN_SWM_2026, LANGS, STREAMS, type Lang, type Stream } from "@rules/catalog";
import { scoreBag } from "@rules/score";
import { detect, loadDetector } from "@/lib/detector";
import { LANG_NAMES, t } from "@/lib/i18n";
import { prepareImage } from "@/lib/image-client";
import { useOnline, useStored } from "@/lib/use-stored";
import { enqueue, listQueue, onQueueChange, removeQueued, syncQueue, upload, type QueuedScan } from "@/lib/queue";
import { Mark } from "../logo";
import { STREAM_STYLE, StreamIcon, streamName } from "../stream";
import { Button } from "../ui";
import { DetectionOverlay, ItemRow, ScoreBlock, type UiItem } from "../verdict";
import { CorrectionSheet } from "./correction-sheet";
import { QrReader } from "./qr-reader";

type Hh = { token: string; flatLabel: string; language: Lang };
type ServerResult = {
  scanId: string; finalScore: number; provisionalScore: number | null; grade: string; segregated: boolean; needsReview: boolean;
  inrRecoverable: number; inrAtRisk: number; vlmStatus: string;
  items: { detectionId: string; label: string; stream: Stream | null; confidence: number | null; source: UiItem["source"]; misplaced: boolean; needsHuman: boolean; reason: string | null; bbox: UiItem["bbox"] }[];
};
type Step =
  | { step: "door" }
  | { step: "stream"; hh: Hh; doorAt: number }
  | { step: "result"; hh: Hh; declared: Stream; doorAt: number };

const sameBox = (a: UiItem["bbox"], b: UiItem["bbox"]) => !!a && !!b && a.every((v, i) => Math.abs(v - b[i]) < 1e-4);

export function CollectorApp({ name, societyId }: { name: string; societyId: string }) {
  const [lang, switchLang] = useStored<Lang>("chaar.lang", "en", LANGS);
  const [tab, setTab] = useState<"scan" | "queue" | "history">("scan");
  const [households, setHouseholds] = useState<Hh[]>([]);
  const [queue, setQueue] = useState<QueuedScan[]>([]);
  const online = useOnline();
  const m = t(lang);

  useEffect(() => {
    const key = `chaar.hh.${societyId}`;
    // Online: fresh list (and cache it). Offline or failing: last cached list, so the manual picker still works.
    fetch("/api/households").then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => {
      setHouseholds(j.households);
      localStorage.setItem(key, JSON.stringify(j.households));
    }).catch(() => setHouseholds(JSON.parse(localStorage.getItem(key) ?? "[]")));
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    loadDetector().catch(() => {}); // warm the model cache
  }, [societyId]);

  const refreshQueue = useCallback(() => { listQueue().then(setQueue); }, []);
  useEffect(() => {
    refreshQueue();
    const off = onQueueChange(refreshQueue);
    const up = () => syncQueue();
    window.addEventListener("online", up);
    syncQueue();
    const iv = setInterval(() => syncQueue(), 20_000);
    return () => { off(); window.removeEventListener("online", up); clearInterval(iv); };
  }, [refreshQueue]);

  const pending = queue.filter((q) => !q.failed).length;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-paper" lang={lang}>
      <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-paper/90 px-4 backdrop-blur">
        <Mark size={24} />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-sm font-semibold">{name}</div>
          <div className="flex items-center gap-1 text-[11px] text-ink-3">
            {online ? <span className="size-1.5 rounded-full bg-wet" /> : <CloudOff className="size-3" />}
            {online ? "Online" : m.offline}
            {pending > 0 && <span className="ml-1 rounded bg-special px-1 font-semibold text-ink">{m.waiting(pending)}</span>}
          </div>
        </div>
        <select value={lang} onChange={(e) => switchLang(e.target.value as Lang)} aria-label={m.language} className="h-9 rounded-md bg-paper-2 px-2 text-sm ring-1 ring-line">
          {LANGS.map((l) => <option key={l} value={l}>{LANG_NAMES[l]}</option>)}
        </select>
        <form action="/api/auth/logout" method="post" onSubmit={async (e) => { e.preventDefault(); await fetch("/api/auth/logout", { method: "POST" }); location.reload(); }}>
          <button className="grid size-9 place-items-center rounded-md text-ink-2 hover:bg-paper-2" aria-label={m.signOut}><LogOut className="size-4" /></button>
        </form>
      </header>

      <main className="flex-1 px-4 pt-4 pb-28">
        {tab === "scan" && <ScanFlow lang={lang} households={households} online={online} />}
        {tab === "queue" && <QueueView lang={lang} queue={queue} />}
        {tab === "history" && <HistoryView lang={lang} />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto grid max-w-md grid-cols-3 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur" aria-label="Collector">
        {([["scan", ScanLine, m.scan], ["queue", Upload, m.queue], ["history", History, m.history]] as const).map(([k, Icon, label]) => (
          <button key={k} onClick={() => setTab(k)} aria-current={tab === k ? "page" : undefined}
            className={`relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${tab === k ? "text-ink" : "text-ink-3"}`}>
            <Icon className="size-5" />
            {label}
            {k === "queue" && pending > 0 && <span className="absolute top-2 right-[calc(50%-22px)] grid min-w-5 place-items-center rounded-full bg-special px-1 text-[10px] text-ink">{pending}</span>}
            {tab === k && <motion.span layoutId="tab" className="absolute inset-x-8 top-0 h-0.5 bg-ink" />}
          </button>
        ))}
      </nav>
    </div>
  );
}

function ScanFlow({ lang, households, online }: { lang: Lang; households: Hh[]; online: boolean }) {
  const [s, setS] = useState<Step>({ step: "door" });
  const m = t(lang);
  const back = () => setS({ step: "door" });
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={s.step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }}>
        {s.step === "door" && <DoorStep lang={lang} households={households} onFlat={(hh) => setS({ step: "stream", hh, doorAt: Date.now() })} />}
        {s.step === "stream" && (
          <div>
            <StepHeader onBack={back} title={m.whichBag} flat={s.hh.flatLabel} />
            <div className="grid grid-cols-2 gap-3">
              {STREAMS.map((st) => (
                <button key={st} type="button" onClick={() => setS({ step: "result", hh: s.hh, declared: st, doorAt: s.doorAt })}
                  className={`relative flex aspect-square flex-col items-start justify-end gap-2 overflow-hidden rounded-2xl p-4 text-left shadow-card transition active:scale-[0.98] ${STREAM_STYLE[st].bg} ${STREAM_STYLE[st].text} ${st === "special_care" ? "ring-2 ring-ink ring-inset" : ""}`}>
                  {st === "special_care" && <span className="hazard absolute inset-x-0 top-0 h-2.5" aria-hidden />}
                  <StreamIcon stream={st} className="absolute top-4 left-4 size-9" />
                  <span className="font-display text-2xl font-extrabold" style={{ fontStretch: "110%" }}>{streamName(st, lang)}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {s.step === "result" && <CaptureAndVerdict key={s.hh.token + s.declared} lang={lang} hh={s.hh} declared={s.declared} doorAt={s.doorAt} online={online} onBack={() => setS({ step: "stream", hh: s.hh, doorAt: s.doorAt })} onDone={back} />}
      </motion.div>
    </AnimatePresence>
  );
}

function StepHeader({ onBack, title, flat }: { onBack: () => void; title: string; flat: string }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <button type="button" onClick={onBack} className="grid size-11 place-items-center rounded-full hover:bg-paper-2" aria-label="Back"><ArrowLeft className="size-5" /></button>
      <div className="min-w-0">
        <div className="text-xs font-semibold text-ink-3">Flat <span className="text-ink">{flat}</span></div>
        <h1 className="font-display text-xl font-bold leading-tight">{title}</h1>
      </div>
    </div>
  );
}

function DoorStep({ lang, households, onFlat }: { lang: Lang; households: Hh[]; onFlat: (h: Hh) => void }) {
  const m = t(lang);
  const [camera, setCamera] = useState(false);
  const [camErr, setCamErr] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const onToken = useCallback(async (token: string) => {
    setCamera(false);
    const local = households.find((h) => h.token === token);
    if (local) return onFlat(local);
    const r = await fetch(`/api/households/resolve?token=${token}`).catch(() => null);
    if (r?.ok) { const j = await r.json(); onFlat({ token, flatLabel: j.flatLabel, language: j.language }); }
    else setErr(r ? (await r.json()).error?.message ?? "Unknown QR" : "Offline and this flat is not cached");
  }, [households, onFlat]);
  const onCamErr = useCallback((e: string) => { setCamera(false); setCamErr(e); }, []);
  const list = households.filter((h) => h.flatLabel.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 40);

  return (
    <div>
      {camera ? (
        <div>
          <QrReader onToken={onToken} onError={onCamErr} />
          <p className="mt-3 text-center text-sm text-ink-2">{m.scanDoorHint}</p>
          <Button variant="secondary" size="lg" className="mt-3 w-full" onClick={() => setCamera(false)}>Cancel</Button>
        </div>
      ) : (
        <button type="button" onClick={() => { setErr(null); setCamErr(null); setCamera(true); }}
          className="group relative flex h-52 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-ink text-paper shadow-lift active:scale-[0.99]">
          <div className="grain absolute inset-0 opacity-20" aria-hidden />
          <ScanLine className="size-14" strokeWidth={1.75} />
          <span className="font-display text-2xl font-extrabold" style={{ fontStretch: "110%" }}>{m.scanDoor}</span>
          <span className="text-sm text-paper/65">{m.scanDoorHint}</span>
        </button>
      )}
      {camErr && <p role="alert" className="mt-3 rounded-lg bg-special-soft px-3 py-2 text-sm">{m.cameraDenied}</p>}
      {err && <p role="alert" className="mt-3 rounded-lg bg-sanitary-soft px-3 py-2 text-sm text-sanitary">{err}</p>}

      <div className="mt-6">
        <label className="flex items-center gap-2 text-sm font-semibold text-ink-2"><Keyboard className="size-4" />{m.orPickFlat}</label>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={m.typeFlat} inputMode="text"
          className="mt-2 h-12 w-full rounded-lg bg-white px-3 text-base ring-1 ring-line outline-none focus:ring-2 focus:ring-dry" />
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {list.map((h) => (
            <button key={h.token} type="button" onClick={() => onFlat(h)} className="h-12 rounded-lg bg-white text-sm font-semibold ring-1 ring-line tnum hover:bg-paper-2 active:bg-paper-3">{h.flatLabel}</button>
          ))}
        </div>
        {!households.length && <p className="mt-2 text-sm text-ink-3">No flats yet — ask your society manager to add flats and print door cards.</p>}
      </div>
    </div>
  );
}

function CaptureAndVerdict({ lang, hh, declared, doorAt, online, onBack, onDone }: { lang: Lang; hh: Hh; declared: Stream; doorAt: number; online: boolean; onBack: () => void; onDone: () => void }) {
  const m = t(lang);
  const fileRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<{ url: string; blob: Blob } | null>(null);
  const [phase, setPhase] = useState<"capture" | "device" | "cloud" | "final" | "queued">("capture");
  const [modelPct, setModelPct] = useState<number | null>(null);
  const [devInfo, setDevInfo] = useState<{ ms: number; runtime: string } | { error: string } | null>(null);
  const [provItems, setProvItems] = useState<UiItem[]>([]);
  const [prov, setProv] = useState<ReturnType<typeof scoreBag> | null>(null);
  const [result, setResult] = useState<ServerResult | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [sheet, setSheet] = useState<{ item?: UiItem } | null>(null);
  const [fixing, setFixing] = useState(false);
  const [tauHi, setTauHi] = useState(0.6);

  useEffect(() => { fileRef.current?.click(); }, []); // open the camera straight away

  async function onFile(f: File) {
    setErr(null);
    const p = await prepareImage(f).catch((e) => { setErr((e as Error).message); return null; });
    if (!p) return;
    setPhoto({ url: p.url, blob: p.blob });
    setPhase("device");
    let dets: { label: string; confidence: number; bbox: [number, number, number, number] }[] = [];
    let modelVersion: string | null = null, runtime: "webgpu" | "wasm" | "none" = "none", detMs = 0;
    try {
      await loadDetector((x) => setModelPct(x));
      setModelPct(null);
      const r = await detect(p.canvas);
      dets = r.detections; modelVersion = r.modelVersion; runtime = r.runtime; detMs = r.ms;
      setTauHi(r.meta.tau_hi);
      setDevInfo({ ms: r.ms, runtime: r.runtime });
    } catch (e) {
      setModelPct(null);
      setDevInfo({ error: (e as Error).message });
    }
    const v = scoreBag(declared, dets.map((d) => ({ label: d.label })), IN_SWM_2026);
    setProv(v);
    setProvItems(dets.map((d, i) => ({ key: `p${i}`, label: d.label, stream: v.items[i].stream, misplaced: v.items[i].misplaced, bbox: d.bbox, confidence: d.confidence, source: "detector" })));
    navigator.vibrate?.(v.segregated ? 30 : [60, 60, 60]);

    const clientScanId = crypto.randomUUID();
    const meta = {
      clientScanId, householdToken: hh.token, declaredStream: declared, capturedAt: new Date().toISOString(), modelVersion,
      detectorRuntime: runtime, detections: dets, provisionalScore: v.score, latencyMs: { detector: detMs, doorToCapture: Date.now() - doorAt },
    };
    await enqueue({ clientScanId, image: p.blob, meta, flatLabel: hh.flatLabel }); // durable first
    if (!online) { setPhase("queued"); return; }
    setPhase("cloud");
    const r = await upload({ image: p.blob, meta });
    if (r.ok) {
      await removeQueued(clientScanId);
      setResult(r.body as ServerResult);
      setPhase("final");
      navigator.vibrate?.(25);
    } else if (r.status === 0 || r.status >= 500 || r.status === 429) {
      setPhase("queued");
    } else {
      await removeQueued(clientScanId);
      setErr(r.error);
      setPhase("final");
    }
  }

  const finalItems: UiItem[] = useMemo(() => (result?.items ?? []).map((it) => {
    const before = provItems.find((p) => sameBox(p.bbox, it.bbox));
    const changed: UiItem["changed"] = it.source === "vlm_sweep" ? (before ? "corrected" : "added") : it.source === "vlm_verify" ? (before && before.label !== it.label ? "corrected" : "verified") : null;
    return { key: it.detectionId, detectionId: it.detectionId, label: it.label, stream: it.stream, misplaced: it.misplaced, needsHuman: it.needsHuman, source: it.source, bbox: it.bbox, confidence: it.confidence, reason: it.reason, changed };
  }), [result, provItems]);

  async function applyFix(label: string) {
    if (!result) return;
    setFixing(true);
    const res = await fetch(`/api/scans/${result.scanId}/corrections`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ detectionId: sheet?.item?.detectionId, newLabel: label }),
    }).catch(() => null);
    setFixing(false);
    setSheet(null);
    if (res?.ok) setResult(await res.json());
    else setErr(res ? (await res.json()).error?.message : "Offline — corrections need a connection");
  }

  const items = result ? finalItems : provItems;
  const shown = result
    ? { score: result.finalScore, grade: result.grade, segregated: result.segregated, inrAtRisk: result.inrAtRisk, inrRecoverable: result.inrRecoverable }
    : prov ? { score: prov.score, grade: prov.grade, segregated: prov.segregated, inrAtRisk: prov.inrAtRisk, inrRecoverable: prov.inrRecoverable } : null;
  const cardUrl = typeof location !== "undefined" ? `${location.origin}/h/${hh.token}` : "";
  const uncertainCount = provItems.filter((p) => (p.confidence ?? 1) < tauHi).length;

  return (
    <div>
      <StepHeader onBack={onBack} title={streamName(declared, lang) + " · " + m.takePhoto} flat={hh.flatLabel} />
      <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />

      {!photo ? (
        <button type="button" onClick={() => fileRef.current?.click()} className={`flex h-64 w-full flex-col items-center justify-center gap-3 rounded-2xl ${STREAM_STYLE[declared].soft} ring-2 ring-dashed ring-ink/15`}>
          <Camera className="size-12" strokeWidth={1.75} />
          <span className="font-display text-xl font-bold">{m.takePhoto}</span>
        </button>
      ) : (
        <DetectionOverlay src={photo.url} items={items} lang={lang} scanning={phase === "device" || phase === "cloud"} onPick={result ? (it) => setSheet({ item: it }) : undefined} />
      )}

      <div className="mt-3 flex min-h-6 flex-wrap items-center gap-1.5 text-xs" aria-live="polite">
        {phase === "device" && <Status><Loader2 className="size-3.5 animate-spin" />{modelPct != null ? `${m.loadingModel} ${Math.round(modelPct * 100)}%` : m.checkingOnDevice}</Status>}
        {phase === "cloud" && <Status tone="info"><Loader2 className="size-3.5 animate-spin" />{m.doubleChecking(uncertainCount)}</Status>}
        {devInfo && ("error" in devInfo ? <Status tone="warn">{m.detectorUnavailable}</Status> : <Status>On device · {devInfo.ms} ms</Status>)}
        {phase === "queued" && <Status tone="warn"><CloudOff className="size-3.5" />{m.savedOffline}</Status>}
        {result && (result.vlmStatus === "ok" ? <Status tone="info"><CheckCircle2 className="size-3.5" />{m.verifiedAi}</Status> : <Status tone="warn"><TriangleAlert className="size-3.5" />{m.verifiedOnDevice}</Status>)}
        {result?.provisionalScore != null && result.provisionalScore !== result.finalScore && <Status>{result.provisionalScore} → {result.finalScore}</Status>}
      </div>

      {err && <p role="alert" className="mt-2 rounded-lg bg-sanitary-soft px-3 py-2 text-sm text-sanitary">{err}</p>}

      {shown && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
          <ScoreBlock {...shown} declared={declared} lang={lang} provisional={!result} />
          {items.length > 0 && (
            <ul className="mt-3 -mx-2 divide-y divide-line/60">
              {[...items].sort((a, b) => Number(b.misplaced) - Number(a.misplaced) || Number(!!b.needsHuman) - Number(!!a.needsHuman)).map((it) => (
                <ItemRow key={it.key} it={it} declared={declared} lang={lang} onPick={result ? (x) => setSheet({ item: x }) : undefined} />
              ))}
            </ul>
          )}
          {result && (
            <button type="button" onClick={() => setSheet({})} className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-ink-2 hover:bg-paper-2">
              <ListPlus className="size-4" />{m.addItem}
            </button>
          )}
        </motion.div>
      )}

      {(phase === "final" || phase === "queued") && (
        <div className="fixed inset-x-0 bottom-16 z-10 mx-auto max-w-md bg-gradient-to-t from-paper via-paper to-transparent px-4 pt-6 pb-3">
          <div className="flex gap-2">
            {result && (
              <a href={`https://wa.me/?text=${encodeURIComponent(t(hh.language).shareText(hh.flatLabel, cardUrl))}`} target="_blank" rel="noopener"
                className="grid size-16 shrink-0 place-items-center rounded-xl bg-wet text-white shadow-card" aria-label={m.share}>
                <Share2 className="size-6" />
              </a>
            )}
            <Button size="xl" className="flex-1" onClick={onDone}><ScanLine className="size-5" />{m.done}</Button>
          </div>
        </div>
      )}

      <CorrectionSheet open={!!sheet} lang={lang} current={sheet?.item?.label} allowRemove={!!sheet?.item}
        suggestions={provItems.map((p) => p.label)} onPick={applyFix} onClose={() => setSheet(null)} />
      {fixing && <div className="fixed inset-0 z-50 grid place-items-center bg-paper/50"><Loader2 className="size-8 animate-spin" /></div>}
    </div>
  );
}

function Status({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "info" | "warn" }) {
  const c = { neutral: "bg-paper-2 text-ink-2", info: "bg-dry-soft text-dry", warn: "bg-special-soft text-[#6b5000]" }[tone];
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium ${c}`}>{children}</span>;
}

function QueueView({ lang, queue }: { lang: Lang; queue: QueuedScan[] }) {
  const m = t(lang);
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-display text-xl font-bold">{m.queue}</h1>
        <Button size="sm" variant="secondary" loading={busy} onClick={async () => { setBusy(true); await syncQueue(true); setBusy(false); }}>
          <RefreshCw className="size-3.5" />{m.syncNow}
        </Button>
      </div>
      {!queue.length ? (
        <p className="rounded-xl bg-paper-2 px-4 py-6 text-center text-ink-2">{m.nothingQueued}</p>
      ) : (
        <ul className="divide-y divide-line rounded-xl bg-white ring-1 ring-line">
          {queue.map((q) => (
            <li key={q.clientScanId} className="flex items-center gap-3 px-4 py-3">
              <span className="font-semibold tnum">{q.flatLabel}</span>
              <span className="text-sm text-ink-3">{streamName(q.meta.declaredStream as Stream, lang)}</span>
              <span className={`ml-auto text-xs ${q.failed ? "text-sanitary" : "text-ink-3"}`}>{q.failed ? q.lastError : q.tries ? `retry ${q.tries}` : "waiting"}</span>
              {q.failed && <button className="text-xs underline" onClick={() => removeQueued(q.clientScanId)}>remove</button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type HistRow = { scanId: string; flatLabel: string; declaredStream: Stream; score: number; grade: string; segregated: boolean; needsReview: boolean; capturedAt: string; vlmStatus: string };
function HistoryView({ lang }: { lang: Lang }) {
  const m = t(lang);
  const [rows, setRows] = useState<HistRow[] | null>(null);
  useEffect(() => { fetch("/api/scans").then((r) => (r.ok ? r.json() : { scans: [] })).then((j) => setRows(j.scans)).catch(() => setRows([])); }, []);
  return (
    <div>
      <h1 className="mb-4 font-display text-xl font-bold">{m.history}</h1>
      {rows === null ? <div className="h-40 animate-pulse rounded-xl bg-paper-2" /> : !rows.length ? (
        <p className="rounded-xl bg-paper-2 px-4 py-6 text-center text-ink-2">{m.noHistory}</p>
      ) : (
        <ul className="divide-y divide-line rounded-xl bg-white ring-1 ring-line">
          {rows.map((r) => (
            <li key={r.scanId} className="flex items-center gap-3 px-4 py-3">
              <span className={`grid size-8 place-items-center rounded-md ${STREAM_STYLE[r.declaredStream].bg} ${STREAM_STYLE[r.declaredStream].text}`}><StreamIcon stream={r.declaredStream} /></span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold tnum">{r.flatLabel}</div>
                <div className="text-xs text-ink-3">{new Date(r.capturedAt).toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className={`font-display text-lg font-bold tnum ${r.segregated ? "text-wet" : "text-sanitary"}`}>{r.score}</div>
                {r.needsReview && <div className="text-[10px] font-semibold text-[#7a5b00]">{m.needsCheck}</div>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
