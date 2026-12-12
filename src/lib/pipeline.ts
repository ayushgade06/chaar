// Confidence router + merge (§17.3, §F4). Pure functions, unit-tested.
import type { Source } from "@rules/score";

export type BBox = [number, number, number, number]; // normalised x, y, w, h (top-left origin)
export type Det = { label: string; confidence: number; bbox: BBox };
export type VlmConf = "high" | "medium" | "low";
export type Verified = { index: number; label: string; confidence: VlmConf; reason: string };
export type Swept = { label: string; confidence: VlmConf; reason: string; bbox: BBox | null };

export type MergedItem = {
  label: string;
  confidence: number | null;
  bbox: BBox | null;
  source: Source;
  vlmConfidence: VlmConf | null;
  reason: string | null;
  needsHuman: boolean;
  detectorLabel: string | null; // what the on-device model said, if it saw this item
};

/** Cost guard: at most this many crops go to the verifier per bag; lower-confidence extras are dropped (the sweep still sees the whole photo). */
export const MAX_CROPS = 12;

export function route(dets: Det[], tauLo: number, tauHi: number, maxUncertain = MAX_CROPS) {
  const accepted: Det[] = [], uncertain: Det[] = [];
  for (const d of dets) {
    if (d.confidence >= tauHi) accepted.push(d);
    else if (d.confidence >= tauLo) uncertain.push(d);
  }
  uncertain.sort((a, b) => b.confidence - a.confidence);
  return { accepted, uncertain: uncertain.slice(0, maxUncertain) };
}

export function iou(a: BBox, b: BBox): number {
  const x1 = Math.max(a[0], b[0]), y1 = Math.max(a[1], b[1]);
  const x2 = Math.min(a[0] + a[2], b[0] + b[2]), y2 = Math.min(a[1] + a[3], b[1] + b[3]);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const union = a[2] * a[3] + b[2] * b[3] - inter;
  return union > 0 ? inter / union : 0;
}

const unsure = (c: VlmConf, label: string) => c === "low" || label === "unknown";

/**
 * Merge detector output with VLM results. Priority: VLM(high) > detector(≥τ_hi) > VLM(medium).
 * If the VLM failed (`vlm === null`), uncertain detections are kept as detector-only.
 */
export function merge(
  accepted: Det[],
  uncertain: Det[],
  vlm: { verified: Verified[]; sweep: Swept[] } | null,
): MergedItem[] {
  const out: MergedItem[] = accepted.map((d) => ({
    label: d.label, confidence: d.confidence, bbox: d.bbox, source: "detector", vlmConfidence: null, reason: null, needsHuman: false, detectorLabel: d.label,
  }));

  uncertain.forEach((d, i) => {
    const v = vlm?.verified.find((x) => x.index === i + 1);
    if (!v) {
      out.push({ label: d.label, confidence: d.confidence, bbox: d.bbox, source: "detector", vlmConfidence: null, reason: null, needsHuman: false, detectorLabel: d.label });
      return;
    }
    const abstain = unsure(v.confidence, v.label);
    out.push({
      label: abstain ? d.label : v.label, confidence: d.confidence, bbox: d.bbox, source: "vlm_verify",
      vlmConfidence: v.confidence, reason: v.reason, needsHuman: abstain, detectorLabel: d.label,
    });
  });

  for (const s of vlm?.sweep ?? []) {
    const overlap = s.bbox ? out.find((o) => o.bbox && iou(o.bbox, s.bbox!) >= 0.5) : undefined;
    if (overlap) {
      // Only a confident VLM read overrides a detector box it overlaps.
      if (s.confidence === "high" && s.label !== "unknown" && s.label !== overlap.label && overlap.source === "detector") {
        Object.assign(overlap, { label: s.label, source: "vlm_sweep", vlmConfidence: s.confidence, reason: s.reason });
      }
      continue;
    }
    if (!s.bbox && out.some((o) => o.label === s.label)) continue;
    out.push({
      label: s.label, confidence: null, bbox: s.bbox, source: "vlm_sweep", vlmConfidence: s.confidence, reason: s.reason,
      needsHuman: unsure(s.confidence, s.label), detectorLabel: null,
    });
  }
  return out;
}
