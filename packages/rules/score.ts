// Pure scoring engine (§17.4). No I/O. Used on the phone (provisional verdict)
// and on the server (final verdict) so both always agree.
import { itemFor, type RulesPack, type Stream } from "./catalog";

export type Source = "detector" | "vlm_verify" | "vlm_sweep" | "human";

export type BagItem = {
  label: string; // catalog label or "unknown"
  confidence?: number;
  source?: Source;
  needsHuman?: boolean; // abstained: VLM said low/unknown
};

export type ScoredItem = BagItem & {
  stream: Stream | null;
  misplaced: boolean;
  penalty: number;
  recognised: boolean;
};

export type Grade = "A" | "B" | "C" | "D";

export type BagVerdict = {
  score: number;
  grade: Grade;
  segregated: boolean;
  needsReview: boolean;
  inrRecoverable: number;
  inrAtRisk: number;
  items: ScoredItem[];
  misplacedCount: number;
};

export function penaltyFor(pack: RulesPack, item: Stream, bag: Stream): number {
  if (item === bag) return 0;
  const p = pack.penalties;
  if (item === "special_care") return p.special_care_elsewhere;
  if (item === "sanitary" && (bag === "wet" || bag === "dry")) return p.sanitary_in_wet_or_dry;
  if (item === "wet" && bag === "dry") return p.wet_in_dry;
  if (item === "dry" && bag === "wet") return p.dry_in_wet;
  return p.other;
}

export function gradeFor(score: number): Grade {
  return score >= 90 ? "A" : score >= 70 ? "B" : score >= 40 ? "C" : "D";
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function scoreBag(declared: Stream, items: BagItem[], pack: RulesPack): BagVerdict {
  let penalties = 0;
  let recoverable = 0;
  let contaminated = false;
  const scored: ScoredItem[] = items.map((it) => {
    const cat = it.label === "unknown" ? undefined : itemFor(pack, it.label);
    if (!cat) return { ...it, stream: null, misplaced: false, penalty: 0, recognised: false };
    const penalty = it.needsHuman ? 0 : penaltyFor(pack, cat.stream, declared);
    const misplaced = !it.needsHuman && cat.stream !== declared;
    penalties += penalty;
    if (declared === "dry") {
      if (cat.recyclable && cat.stream === "dry") recoverable += (cat.avgMassG / 1000) * cat.rateInrPerKg;
      if (misplaced && (cat.stream === "wet" || cat.stream === "sanitary")) contaminated = true;
    }
    return { ...it, stream: cat.stream, misplaced, penalty, recognised: true };
  });
  const score = Math.max(0, 100 - penalties);
  const misplacedCount = scored.filter((s) => s.misplaced).length;
  return {
    score,
    grade: gradeFor(score),
    segregated: misplacedCount === 0,
    needsReview: scored.some((s) => s.needsHuman),
    inrRecoverable: round2(recoverable),
    inrAtRisk: contaminated ? round2(recoverable) : 0,
    items: scored,
    misplacedCount,
  };
}
