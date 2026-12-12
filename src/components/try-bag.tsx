"use client";
import { ImagePlus, Loader2, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { IN_SWM_2026, STREAMS, type Stream } from "@rules/catalog";
import { scoreBag } from "@rules/score";
import { detect, loadDetector } from "@/lib/detector";
import { prepareImage } from "@/lib/image-client";
import { DetectionOverlay, ItemRow, RATE_NOTE, ScoreBlock, type UiItem } from "./verdict";
import { STREAM_STYLE, StreamIcon, streamName } from "./stream";
import { Button, Pill } from "./ui";

type Sample = { file: string; declaredStream: Stream; credit: string };
type Stage = "pick" | "device" | "cloud" | "done";
type Final = { score: number; grade: string; segregated: boolean; inrAtRisk: number; inrRecoverable: number; vlmStatus: string; ms?: number; tokens?: number };

export function TryBag() {
  const [samples, setSamples] = useState<Sample[]>([]);
  const [declared, setDeclared] = useState<Stream>("dry");
  const [img, setImg] = useState<{ url: string; blob: Blob; canvas: HTMLCanvasElement; credit?: string } | null>(null);
  const [stage, setStage] = useState<Stage>("pick");
  const [items, setItems] = useState<UiItem[]>([]);
  const [prov, setProv] = useState<ReturnType<typeof scoreBag> | null>(null);
  const [final, setFinal] = useState<Final | null>(null);
  const [device, setDevice] = useState<{ ms: number; runtime: string } | { error: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/samples/samples.json").then((r) => (r.ok ? r.json() : [])).then(setSamples).catch(() => setSamples([]));
  }, []);

  async function choose(blob: Blob, credit?: string, stream?: Stream) {
    setErr(null); setFinal(null); setItems([]); setProv(null); setDevice(null); setStage("pick");
    try {
      const p = await prepareImage(blob);
      setImg({ ...p, credit });
      if (stream) setDeclared(stream);
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  async function run() {
    if (!img) return;
    setErr(null); setFinal(null); setStage("device");
    let dets: { label: string; confidence: number; bbox: [number, number, number, number] }[] = [];
    let modelVersion: string | null = null;
    try {
      await loadDetector((p) => setProgress(p));
      setProgress(null);
      const r = await detect(img.canvas);
      dets = r.detections; modelVersion = r.modelVersion;
      setDevice({ ms: r.ms, runtime: r.runtime });
    } catch (e) {
      setProgress(null);
      setDevice({ error: (e as Error).message });
    }
    const v = scoreBag(declared, dets.map((d) => ({ label: d.label })), IN_SWM_2026);
    setProv(v);
    setItems(dets.map((d, i) => ({ key: `d${i}`, label: d.label, stream: v.items[i].stream, misplaced: v.items[i].misplaced, bbox: d.bbox, confidence: d.confidence, source: "detector" })));
    setStage("cloud");
    try {
      const fd = new FormData();
      fd.append("image", img.blob, "bag.jpg");
      fd.append("meta", JSON.stringify({ declaredStream: declared, modelVersion, detections: dets }));
      const res = await fetch("/api/try", { method: "POST", body: fd });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error?.message ?? "Check failed");
      setItems(j.items.map((it: UiItem & { detectorLabel: string | null }, i: number) => ({
        key: `f${i}`, label: it.label, stream: it.stream, misplaced: it.misplaced, bbox: it.bbox, confidence: it.confidence, source: it.source,
        needsHuman: it.needsHuman, reason: it.reason,
        changed: it.source === "vlm_sweep" ? "added" : it.source === "vlm_verify" ? (it.detectorLabel !== it.label ? "corrected" : "verified") : null,
      })));
      setFinal({ score: j.finalScore, grade: j.grade, segregated: j.segregated, inrAtRisk: j.inrAtRisk, inrRecoverable: j.inrRecoverable, vlmStatus: j.vlmStatus, ms: j.usage?.vlmMs, tokens: (j.usage?.inputTokens ?? 0) + (j.usage?.outputTokens ?? 0) });
    } catch (e) {
      setErr((e as Error).message);
    }
    setStage("done");
  }

  const shown = final ?? (prov ? { score: prov.score, grade: prov.grade, segregated: prov.segregated, inrAtRisk: prov.inrAtRisk, inrRecoverable: prov.inrRecoverable, vlmStatus: "" } : null);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
      <div>
        {img ? (
          <DetectionOverlay src={img.url} items={items} scanning={stage === "device" || stage === "cloud"} />
        ) : (
          <div className="grid aspect-[4/3] place-items-center rounded-xl bg-paper-2 ring-1 ring-line ring-inset text-ink-3">Pick a sample below or use your own photo</div>
        )}
        {img?.credit && <p className="mt-2 text-[11px] text-ink-3">{img.credit}</p>}
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {samples.map((s) => (
            <button key={s.file} type="button" onClick={async () => choose(await (await fetch(`/samples/${s.file}`)).blob(), s.credit, s.declaredStream)}
              className="size-16 shrink-0 overflow-hidden rounded-lg ring-1 ring-line transition hover:ring-2 hover:ring-ink focus-visible:ring-2" aria-label={`Sample ${s.file}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/samples/${s.file}`} alt="" className="size-full object-cover" loading="lazy" />
            </button>
          ))}
          <button type="button" onClick={() => fileRef.current?.click()} className="grid size-16 shrink-0 place-items-center rounded-lg bg-paper-2 text-ink-2 ring-1 ring-line ring-inset hover:bg-paper-3" aria-label="Use your own photo">
            <ImagePlus className="size-5" />
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && choose(e.target.files[0])} />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <div className="mb-2 text-sm font-semibold">The household says this is a…</div>
          <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Declared bag">
            {STREAMS.map((s) => (
              <button key={s} role="radio" aria-checked={declared === s} type="button" onClick={() => setDeclared(s)}
                className={`flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-xs font-semibold transition ${declared === s ? `${STREAM_STYLE[s].bg} ${STREAM_STYLE[s].text} shadow-card` : "bg-paper-2 text-ink-2 hover:bg-paper-3"}`}>
                <StreamIcon stream={s} className="size-4" />
                {streamName(s)}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="lg" className="flex-1" onClick={run} disabled={!img} loading={stage === "device" || stage === "cloud"}>
            {stage === "done" ? <RotateCcw className="size-4" /> : stage === "pick" ? <Play className="size-4" /> : null}
            {stage === "device" ? (progress != null ? `Downloading detector ${Math.round(progress * 100)}%` : "Checking on device…") : stage === "cloud" ? "Double-checking with AI…" : stage === "done" ? "Run again" : "Check this bag"}
          </Button>
        </div>
        {device && (
          <div className="flex flex-wrap gap-1.5 text-xs">
            {"error" in device ? <Pill tone="warn">On-device detector unavailable: {device.error}</Pill> : <Pill>On device · {device.runtime.toUpperCase()} · {device.ms} ms</Pill>}
            {final && (final.vlmStatus === "ok" ? <Pill tone="info">AI check · {((final.ms ?? 0) / 1000).toFixed(1)} s · {final.tokens} tokens</Pill> : <Pill tone="warn">Verified on device only ({final.vlmStatus})</Pill>)}
          </div>
        )}
        {err && <div role="alert" className="rounded-lg bg-sanitary-soft px-3 py-2 text-sm text-sanitary">{err}</div>}
        {shown && (
          <div className="rounded-xl bg-white/80 p-4 ring-1 ring-line">
            <ScoreBlock {...shown} declared={declared} lang="en" provisional={!final} />
            <ul className="mt-3 -mx-1 divide-y divide-line/70">
              {items.map((it) => <ItemRow key={it.key} it={it} declared={declared} lang="en" />)}
              {stage === "cloud" && <li className="flex items-center gap-2 px-3 py-2.5 text-sm text-ink-3"><Loader2 className="size-4 animate-spin" />Looking for anything the detector missed…</li>}
              {stage === "done" && !items.length && <li className="px-3 py-2.5 text-sm text-ink-3">No items recognised.</li>}
            </ul>
            <p className="mt-3 text-[11px] leading-relaxed text-ink-3">{RATE_NOTE} Nothing you check here is stored.</p>
          </div>
        )}
      </div>
    </div>
  );
}
