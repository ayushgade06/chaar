"use client";
// On-device detector: onnxruntime-web, WebGPU first, WASM fallback.
import type * as Ort from "onnxruntime-web";
import { decode, letterboxParams, toTensorData, type RawDet } from "./yolo";

export type ModelMeta = { id: string; classes: string[]; imgsz: number; tau_lo: number; tau_hi: number; metrics?: Record<string, unknown> };
export type DetectorState =
  | { status: "idle" | "loading"; progress?: number }
  | { status: "ready"; runtime: "webgpu" | "wasm"; meta: ModelMeta }
  | { status: "unavailable"; reason: string };

const MODEL_ID = "chaar-det-v1";
let loading: Promise<{ session: Ort.InferenceSession; ort: typeof Ort; meta: ModelMeta; runtime: "webgpu" | "wasm" }> | null = null;

async function fetchWithProgress(url: string, onProgress?: (p: number) => void): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`model download failed (${res.status})`);
  const total = Number(res.headers.get("content-length") || 0);
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    if (total) onProgress?.(got / total);
  }
  const buf = new Uint8Array(got);
  let o = 0;
  for (const c of chunks) { buf.set(c, o); o += c.length; }
  return buf.buffer;
}

export function loadDetector(onProgress?: (p: number) => void) {
  return (loading ??= (async () => {
    const metaRes = await fetch(`/models/${MODEL_ID}.json`);
    if (!metaRes.ok) throw new Error("detector model not published yet");
    const meta = (await metaRes.json()) as ModelMeta;
    const ort = await import("onnxruntime-web");
    ort.env.wasm.wasmPaths = "/ort/";
    ort.env.wasm.numThreads = 1; // no cross-origin isolation needed
    const model = await fetchWithProgress(`/models/${MODEL_ID}.onnx`, onProgress);
    const hasGpu = typeof navigator !== "undefined" && "gpu" in navigator;
    if (hasGpu) {
      try {
        const session = await ort.InferenceSession.create(model, { executionProviders: ["webgpu"] });
        return { session, ort, meta, runtime: "webgpu" as const };
      } catch {
        /* fall through to wasm */
      }
    }
    const session = await ort.InferenceSession.create(model, { executionProviders: ["wasm"] });
    return { session, ort, meta, runtime: "wasm" as const };
  })().catch((e) => {
    loading = null;
    throw e;
  }));
}

/** Run detection on an image element/bitmap. Returns detections + timing. */
export async function detect(img: ImageBitmap | HTMLImageElement | HTMLCanvasElement) {
  const { session, ort, meta, runtime } = await loadDetector();
  const t0 = performance.now();
  const w = "naturalWidth" in img ? img.naturalWidth : img.width;
  const h = "naturalHeight" in img ? img.naturalHeight : img.height;
  const lb = letterboxParams(w, h, meta.imgsz);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = meta.imgsz;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "rgb(114,114,114)";
  ctx.fillRect(0, 0, meta.imgsz, meta.imgsz);
  ctx.drawImage(img, lb.padX, lb.padY, Math.round(w * lb.scale), Math.round(h * lb.scale));
  const data = toTensorData(ctx.getImageData(0, 0, meta.imgsz, meta.imgsz).data, meta.imgsz);
  const input = new ort.Tensor("float32", data, [1, 3, meta.imgsz, meta.imgsz]);
  const out = await session.run({ [session.inputNames[0]]: input });
  const t = out[session.outputNames[0]];
  const dets: RawDet[] = decode(t.data as Float32Array, t.dims, meta.classes, lb, Math.min(0.25, meta.tau_lo));
  return { detections: dets, ms: Math.round(performance.now() - t0), runtime, modelVersion: meta.id, meta };
}
