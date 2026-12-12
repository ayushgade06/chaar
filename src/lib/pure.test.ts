import { describe, expect, it } from "vitest";
import { expandFlats } from "./flats";
import { iou, merge, route, type Det } from "./pipeline";
import { nextDelayMs, shouldDrop } from "./queue-policy";
import { decode, letterboxParams, toTensorData } from "./yolo";

const d = (label: string, confidence: number, bbox: Det["bbox"] = [0.1, 0.1, 0.2, 0.2]): Det => ({ label, confidence, bbox });

describe("route", () => {
  it("splits by τ_lo / τ_hi with inclusive lower bounds and drops below τ_lo", () => {
    const r = route([d("a", 0.9), d("b", 0.6), d("c", 0.59), d("e", 0.25), d("f", 0.24)], 0.25, 0.6);
    expect(r.accepted.map((x) => x.label)).toEqual(["a", "b"]);
    expect(r.uncertain.map((x) => x.label)).toEqual(["c", "e"]);
  });
  it("caps verifier crops, keeping the most confident uncertain detections", () => {
    const many = Array.from({ length: 20 }, (_, i) => d(`x${i}`, 0.3 + i * 0.01));
    const r = route(many, 0.25, 0.6, 5);
    expect(r.uncertain.map((x) => x.label)).toEqual(["x19", "x18", "x17", "x16", "x15"]);
  });
});

describe("iou", () => {
  it("is 1 for identical, 0 for disjoint, 1/7 for half-shifted squares", () => {
    expect(iou([0, 0, 1, 1], [0, 0, 1, 1])).toBe(1);
    expect(iou([0, 0, 0.1, 0.1], [0.5, 0.5, 0.1, 0.1])).toBe(0);
    expect(iou([0, 0, 2, 2], [1, 1, 2, 2])).toBeCloseTo(1 / 7);
  });
});

describe("merge", () => {
  const acc = [d("pet_bottle", 0.9, [0, 0, 0.2, 0.2])];
  const unc = [d("milk_pouch", 0.4, [0.5, 0.5, 0.2, 0.2]), d("cardboard", 0.3, [0.7, 0, 0.2, 0.2])];

  it("keeps uncertain detections as detector-only when the VLM failed", () => {
    const m = merge(acc, unc, null);
    expect(m.map((x) => [x.label, x.source, x.needsHuman])).toEqual([
      ["pet_bottle", "detector", false], ["milk_pouch", "detector", false], ["cardboard", "detector", false],
    ]);
  });

  it("applies VLM verification by 1-based index and abstains on low/unknown", () => {
    const m = merge(acc, unc, {
      verified: [
        { index: 1, label: "food_waste", confidence: "high", reason: "wet rice" },
        { index: 2, label: "unknown", confidence: "low", reason: "blurry" },
      ],
      sweep: [],
    });
    expect(m[1]).toMatchObject({ label: "food_waste", source: "vlm_verify", detectorLabel: "milk_pouch", needsHuman: false });
    expect(m[2]).toMatchObject({ label: "cardboard", source: "vlm_verify", needsHuman: true });
  });

  it("sweep: adds new items, skips overlaps unless high-confidence relabel of a detector box, dedupes box-less by label", () => {
    const m = merge(acc, [], {
      verified: [],
      sweep: [
        { label: "battery", confidence: "high", reason: "AA cell", bbox: [0.6, 0.6, 0.1, 0.1] }, // new
        { label: "glass_bottle", confidence: "medium", reason: "?", bbox: [0, 0, 0.2, 0.2] }, // overlap, medium → ignored
        { label: "pet_bottle", confidence: "high", reason: "dup", bbox: null }, // box-less dup → ignored
        { label: "syringe_thermometer", confidence: "low", reason: "maybe", bbox: null }, // new but unsure
      ],
    });
    expect(m.map((x) => x.label)).toEqual(["pet_bottle", "battery", "syringe_thermometer"]);
    expect(m[2].needsHuman).toBe(true);
    const m2 = merge(acc, [], { verified: [], sweep: [{ label: "glass_bottle", confidence: "high", reason: "glass", bbox: [0, 0, 0.2, 0.2] }] });
    expect(m2).toHaveLength(1);
    expect(m2[0]).toMatchObject({ label: "glass_bottle", source: "vlm_sweep", detectorLabel: "pet_bottle" });
  });
});

describe("queue policy", () => {
  it("backs off exponentially, capped at 10 min", () => {
    expect([1, 2, 3, 4].map(nextDelayMs)).toEqual([5000, 10000, 20000, 40000]);
    expect(nextDelayMs(30)).toBe(600000);
  });
  it("drops only permanent client errors", () => {
    expect([400, 403, 404, 413, 422].every(shouldDrop)).toBe(true);
    expect([0, 401, 408, 429, 500, 503].some(shouldDrop)).toBe(false);
  });
});

describe("expandFlats", () => {
  it("expands floor×unit ranges, plain ranges and lists, deduped", () => {
    const a = expandFlats("A-101..A-410");
    expect(a).toHaveLength(40);
    expect(a.slice(0, 2)).toEqual(["A-101", "A-102"]);
    expect(a.at(-1)).toBe("A-410");
    expect(expandFlats("B-1..B-3, Shop-1, B-2")).toEqual(["B-1", "B-2", "B-3", "Shop-1"]);
  });
  it("rejects huge, reversed and mismatched ranges without looping", () => {
    expect(() => expandFlats("1..99999999")).toThrow(/500/);
    expect(() => expandFlats("A-5..A-1")).toThrow();
    expect(() => expandFlats("A-1..B-3")).toThrow(/prefix/);
  });
});

describe("yolo", () => {
  it("letterboxes a landscape image centred", () => {
    const lb = letterboxParams(1280, 640, 640);
    expect(lb.scale).toBe(0.5);
    expect(lb.padX).toBe(0);
    expect(lb.padY).toBe(160);
  });
  it("converts RGBA to planar RGB / 255", () => {
    const t = toTensorData(new Uint8ClampedArray([255, 0, 51, 255]), 1);
    expect(t[0]).toBe(1);
    expect(t[1]).toBe(0);
    expect(t[2]).toBeCloseTo(0.2);
  });
  it("decodes [1, 4+nc, N], applies class-wise NMS and undoes the letterbox", () => {
    const classes = ["a", "b"], n = 3;
    // anchors: two overlapping 'a' boxes (0.9, 0.8) and one 'b' box at the same place (0.7)
    const cols = [
      [320, 320, 100, 100, 0.9, 0.1],
      [322, 322, 100, 100, 0.8, 0.1],
      [320, 320, 100, 100, 0.1, 0.7],
    ];
    const out = new Float32Array(6 * n);
    cols.forEach((c, i) => c.forEach((v, r) => (out[r * n + i] = v)));
    const lb = letterboxParams(1280, 640, 640); // padY 160, scale .5
    const dets = decode(out, [1, 6, n], classes, lb);
    expect(dets.map((x) => x.label)).toEqual(["a", "b"]);
    const [x, y, w, h] = dets[0].bbox;
    expect(x).toBeCloseTo((270 / 0.5) / 1280);
    expect(y).toBeCloseTo(((270 - 160) / 0.5) / 640);
    expect(w).toBeCloseTo(200 / 1280);
    expect(h).toBeCloseTo(200 / 640);
    expect(() => decode(out, [1, 6, n], ["a"], lb)).toThrow(/classes/);
  });
  it("decodes end-to-end [1, K, 6] output (YOLO26) with the same NMS + unletterbox", () => {
    const rowsE = [
      [270, 270, 370, 370, 0.9, 0],
      [272, 272, 372, 372, 0.8, 0], // duplicate of row 0 → suppressed
      [270, 270, 370, 370, 0.7, 1],
      [0, 0, 10, 10, 0.1, 1], // below conf
    ];
    const out = new Float32Array(rowsE.flat());
    const lb = letterboxParams(1280, 640, 640);
    const dets = decode(out, [1, 4, 6], ["a", "b", "c"], lb);
    expect(dets.map((x) => [x.label, x.confidence])).toEqual([["a", expect.closeTo(0.9)], ["b", expect.closeTo(0.7)]]);
    expect(dets[0].bbox[0]).toBeCloseTo(540 / 1280);
    expect(dets[0].bbox[1]).toBeCloseTo(220 / 640);
  });
});
