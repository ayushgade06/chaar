// YOLO (Ultralytics ONNX export) pre/post-processing — pure TS, shared by the
// browser detector and the Node parity test so there is one implementation.
// Two output layouts are supported:
//  - end-to-end (YOLO26 default, what we ship): [1, K, 6] rows x1, y1, x2, y2, score, class_id
//  - classic: [1, 4 + nc, N] rows cx, cy, w, h, then per-class (sigmoid) scores
// Both in letterboxed input pixels. Mirrors ml/chaar_onnx.py (golden parity test).

export type RawDet = { label: string; confidence: number; bbox: [number, number, number, number] };

export type Letterbox = { scale: number; padX: number; padY: number; size: number; srcW: number; srcH: number };

export function letterboxParams(srcW: number, srcH: number, size: number): Letterbox {
  const scale = Math.min(size / srcW, size / srcH);
  const newW = Math.round(srcW * scale), newH = Math.round(srcH * scale);
  return { scale, padX: Math.floor((size - newW) / 2), padY: Math.floor((size - newH) / 2), size, srcW, srcH };
}

/** RGBA pixels of the letterboxed canvas (size×size) → Float32 NCHW, RGB, /255. */
export function toTensorData(rgba: Uint8ClampedArray | Uint8Array, size: number): Float32Array {
  const area = size * size;
  const out = new Float32Array(3 * area);
  for (let i = 0; i < area; i++) {
    out[i] = rgba[i * 4] / 255;
    out[area + i] = rgba[i * 4 + 1] / 255;
    out[2 * area + i] = rgba[i * 4 + 2] / 255;
  }
  return out;
}

function iouXyxy(a: number[], b: number[]) {
  const w = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]));
  const h = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const inter = w * h;
  const u = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter;
  return u > 0 ? inter / u : 0;
}

/** Decode + class-wise NMS + undo letterbox → normalised [x, y, w, h] in the source image. */
export function decode(
  output: Float32Array,
  dims: readonly number[],
  classes: string[],
  lb: Letterbox,
  confThreshold = 0.25,
  iouThreshold = 0.45,
  maxDet = 100,
): RawDet[] {
  const [, rows, n] = dims;
  const cands: { box: number[]; score: number; cls: number }[] = [];
  const e2e = n === 6 && rows !== 4 + classes.length;
  if (e2e) {
    for (let i = 0; i < rows; i++) {
      const o = i * 6, score = output[o + 4], cls = Math.round(output[o + 5]);
      if (score < confThreshold) continue;
      if (cls < 0 || cls >= classes.length) throw new Error(`class id ${cls} outside metadata (${classes.length} classes)`);
      cands.push({ box: [output[o], output[o + 1], output[o + 2], output[o + 3]], score, cls });
    }
  }
  const nc = rows - 4;
  if (!e2e && nc !== classes.length) throw new Error(`model has ${nc} classes, metadata lists ${classes.length}`);
  for (let i = 0; !e2e && i < n; i++) {
    let best = -1, score = confThreshold;
    for (let c = 0; c < nc; c++) {
      const v = output[(4 + c) * n + i];
      if (v > score) { score = v; best = c; }
    }
    if (best < 0) continue;
    const cx = output[i], cy = output[n + i], w = output[2 * n + i], h = output[3 * n + i];
    cands.push({ box: [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], score, cls: best });
  }
  cands.sort((a, b) => b.score - a.score);
  const kept: typeof cands = [];
  for (const c of cands) {
    if (kept.length >= maxDet) break;
    if (kept.some((k) => k.cls === c.cls && iouXyxy(k.box, c.box) > iouThreshold)) continue;
    kept.push(c);
  }
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  return kept.map(({ box, score, cls }) => {
    const x1 = clamp((box[0] - lb.padX) / lb.scale / lb.srcW), y1 = clamp((box[1] - lb.padY) / lb.scale / lb.srcH);
    const x2 = clamp((box[2] - lb.padX) / lb.scale / lb.srcW), y2 = clamp((box[3] - lb.padY) / lb.scale / lb.srcH);
    return { label: classes[cls], confidence: score, bbox: [x1, y1, x2 - x1, y2 - y1] as [number, number, number, number] };
  }).filter((d) => d.bbox[2] > 0 && d.bbox[3] > 0);
}
