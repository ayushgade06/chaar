// Detector parity: the TypeScript pre/post-processing the browser uses (src/lib/yolo.ts) must reproduce
// the Python reference (ml/chaar_onnx.py) on the shipped ONNX model. Golden files are written by ml/export.py.
// Resampling differs slightly (PIL bilinear vs libvips linear vs browser canvas), so boxes are matched with
// tolerances rather than bit-exactly; the thresholds below are the contract.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { decode, letterboxParams, toTensorData, type RawDet } from "@/lib/yolo";

const ROOT = path.resolve(__dirname, "..");
const MODEL = path.join(ROOT, "public/models/chaar-det-v1.onnx");
const META = path.join(ROOT, "public/models/chaar-det-v1.json");
const GOLD = path.join(ROOT, "ml/golden");
const ready = existsSync(MODEL) && existsSync(META) && existsSync(GOLD);

const iou = (a: number[], b: number[]) => {
  const x1 = Math.max(a[0], b[0]), y1 = Math.max(a[1], b[1]);
  const x2 = Math.min(a[0] + a[2], b[0] + b[2]), y2 = Math.min(a[1] + a[3], b[1] + b[3]);
  const i = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  return i / (a[2] * a[3] + b[2] * b[3] - i);
};

describe.skipIf(!ready)("detector parity (TS vs Python golden)", () => {
  it("matches confident golden detections on every golden image", async () => {
    const ort = await import("onnxruntime-web");
    ort.env.wasm.numThreads = 1;
    const session = await ort.InferenceSession.create(readFileSync(MODEL));
    const meta = JSON.parse(readFileSync(META, "utf8")) as { classes: string[]; imgsz: number };
    const files = readdirSync(GOLD).filter((f) => f.endsWith(".json"));
    expect(files.length).toBeGreaterThanOrEqual(10);

    let considered = 0, matched = 0;
    for (const f of files) {
      const g = JSON.parse(readFileSync(path.join(GOLD, f), "utf8")) as { image: string; width: number; height: number; detections: RawDet[] };
      const img = sharp(path.join(GOLD, "images", g.image)).removeAlpha();
      const lb = letterboxParams(g.width, g.height, meta.imgsz);
      const nw = Math.round(g.width * lb.scale), nh = Math.round(g.height * lb.scale);
      const rgba = await img
        .resize(nw, nh, { kernel: "linear", fit: "fill" })
        .extend({ left: lb.padX, top: lb.padY, right: meta.imgsz - nw - lb.padX, bottom: meta.imgsz - nh - lb.padY, background: { r: 114, g: 114, b: 114 } })
        .ensureAlpha().raw().toBuffer();
      const input = new ort.Tensor("float32", toTensorData(rgba, meta.imgsz), [1, 3, meta.imgsz, meta.imgsz]);
      const out = await session.run({ [session.inputNames[0]]: input });
      const t = out[session.outputNames[0]];
      const ours = decode(t.data as Float32Array, t.dims, meta.classes, lb, 0.25, 0.45);

      for (const gd of g.detections.filter((d) => d.confidence >= 0.4)) {
        considered++;
        const hit = ours.find((o) => o.label === gd.label && iou(o.bbox, gd.bbox) >= 0.85 && Math.abs(o.confidence - gd.confidence) <= 0.07);
        if (hit) matched++;
        else console.warn(`[parity] ${g.image}: no match for ${gd.label} ${gd.confidence.toFixed(2)}`);
      }
    }
    expect(considered).toBeGreaterThan(0);
    expect(matched / considered).toBeGreaterThanOrEqual(0.9);
  }, 300_000);
});
