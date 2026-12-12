// Ablation: detector-only vs detector + Claude verifier, on the golden test images (TACO test split, never trained on).
// Metric: per-image item-label sets vs ground-truth label sets (micro precision / recall over labels), plus
// segregation-verdict agreement for a "dry" declared bag, token usage and latency. Live API calls — costs real tokens.
//   npx tsx --conditions react-server scripts/vlm-eval.mts   → writes ml/VLM_EVAL.md
import { config } from "dotenv";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { IN_SWM_2026 } from "../packages/rules/catalog";
import { scoreBag } from "../packages/rules/score";

config({ path: ".env.local" });
const { analyzeBag } = await import("../src/lib/scan-service");

const ROOT = process.cwd();
const GOLD = path.join(ROOT, "ml/golden");
const LABELS = path.join(ROOT, "ml/data/taco_chaar/labels/test");
const meta = JSON.parse(readFileSync(path.join(ROOT, "public/models/chaar-det-v1.json"), "utf8")) as { classes: string[]; tau_lo: number; tau_hi: number };

type Counts = { tp: number; fp: number; fn: number };
const add = (c: Counts, pred: Set<string>, gt: Set<string>) => {
  for (const p of pred) { if (gt.has(p)) c.tp++; else c.fp++; }
  for (const g of gt) if (!pred.has(g)) c.fn++;
};
const pr = (c: Counts) => ({ p: c.tp / Math.max(1, c.tp + c.fp), r: c.tp / Math.max(1, c.tp + c.fn) });

const det: Counts = { tp: 0, fp: 0, fn: 0 }, hyb: Counts = { tp: 0, fp: 0, fn: 0 };
let agreeDet = 0, agreeHyb = 0, n = 0, inTok = 0, outTok = 0, failed = 0;
const ms: number[] = [];
const rows: string[] = [];

for (const f of readdirSync(GOLD).filter((x) => x.endsWith(".json"))) {
  const g = JSON.parse(readFileSync(path.join(GOLD, f), "utf8"));
  const gt = new Set(readFileSync(path.join(LABELS, g.image.replace(/\.jpg$/, ".txt")), "utf8").split("\n").filter(Boolean).map((l) => meta.classes[Number(l.split(" ")[0])]));
  const dets = g.detections as { label: string; confidence: number; bbox: [number, number, number, number] }[];
  const detOnly = new Set(dets.filter((d) => d.confidence >= meta.tau_lo).map((d) => d.label));
  const r = await analyzeBag({ image: readFileSync(path.join(GOLD, "images", g.image)), declared: "dry", detections: dets, modelVersion: "chaar-det-v1", pack: IN_SWM_2026 });
  if (r.vlm.status !== "ok") failed++;
  const hybrid = new Set(r.merged.filter((m) => !m.needsHuman).map((m) => m.label));
  add(det, detOnly, gt); add(hyb, hybrid, gt);
  const truth = scoreBag("dry", [...gt].map((label) => ({ label })), IN_SWM_2026).segregated;
  agreeDet += +(scoreBag("dry", [...detOnly].map((label) => ({ label })), IN_SWM_2026).segregated === truth);
  agreeHyb += +(scoreBag("dry", [...hybrid].map((label) => ({ label })), IN_SWM_2026).segregated === truth);
  inTok += r.vlm.inputTokens ?? 0; outTok += r.vlm.outputTokens ?? 0; ms.push(r.vlm.ms ?? 0); n++;
  rows.push(`| ${g.image} | ${[...gt].join(", ")} | ${[...detOnly].join(", ") || "—"} | ${[...hybrid].join(", ") || "—"} | ${r.vlm.status} |`);
  console.log(n, g.image, r.vlm.status);
}

ms.sort((a, b) => a - b);
const d = pr(det), h = pr(hyb);
const pct = (x: number) => `${(100 * x).toFixed(1)}%`;
writeFileSync(path.join(ROOT, "ml/VLM_EVAL.md"), `# Verifier ablation (detector only vs detector + Claude)

Run: ${new Date().toISOString()} · model \`${process.env.VLM_MODEL || "claude-haiku-5-5"}\` · ${n} golden test images (TACO test split, not trained on) · router τ_lo ${meta.tau_lo}, τ_hi ${meta.tau_hi}.
Script: \`scripts/vlm-eval.mts\`. Labels compared per image as sets (an item class present or not), micro-averaged. Items the verifier marked "not sure" are excluded from the hybrid set.

| | label precision | label recall | "dry bag segregated?" verdict agrees with ground truth |
|---|---|---|---|
| Detector only | ${pct(d.p)} | ${pct(d.r)} | ${agreeDet}/${n} |
| Detector + verifier | ${pct(h.p)} | ${pct(h.r)} | ${agreeHyb}/${n} |

Verifier calls: ${n - failed}/${n} ok · latency p50 ${ms[Math.floor(n / 2)] ?? 0} ms, max ${ms.at(-1) ?? 0} ms · tokens per image: ${Math.round(inTok / Math.max(1, n))} in / ${Math.round(outTok / Math.max(1, n))} out.

**Caveats.** ${n} images is a small sample; TACO is outdoor litter, not Indian household bags; TACO labels are incomplete (unlabelled items
the verifier finds count as false positives here, which penalises the hybrid). Treat this as a smoke-level ablation, not a benchmark.

| image | ground truth | detector | detector + verifier | verifier |
|---|---|---|---|---|
${rows.join("\n")}
`);
console.log({ detector: d, hybrid: h, agreeDet, agreeHyb, n, failed });
