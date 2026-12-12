import { describe, expect, it } from "vitest";
import { IN_SWM_2026 as P, LANGS, STREAMS } from "./catalog";
import { scoreBag, type BagItem } from "./score";
import type { Stream } from "./catalog";

const b = (...labels: string[]): BagItem[] => labels.map((label) => ({ label }));

// Hand-computed expectations (penalties: special 40, sanitary 30, wet-in-dry 20, dry-in-wet 10, other 10).
const fixtures: [string, Stream, BagItem[], { score: number; grade: string; seg: boolean; rec: number; risk: number; review?: boolean }][] = [
  ["clean dry bag", "dry", b("pet_bottle", "cardboard"), { score: 100, grade: "A", seg: true, rec: 1.3, risk: 0 }],
  ["food in dry", "dry", b("pet_bottle", "food_waste"), { score: 80, grade: "B", seg: false, rec: 0.5, risk: 0.5 }],
  ["pad + battery in dry", "dry", b("pet_bottle", "sanitary_pad_diaper", "battery"), { score: 30, grade: "D", seg: false, rec: 0.5, risk: 0.5 }],
  ["bottle in wet", "wet", b("food_waste", "pet_bottle"), { score: 90, grade: "A", seg: false, rec: 0, risk: 0 }],
  ["battery in wet", "wet", b("battery"), { score: 60, grade: "C", seg: false, rec: 0, risk: 0 }],
  ["bottle in sanitary", "sanitary", b("pet_bottle"), { score: 90, grade: "A", seg: false, rec: 0, risk: 0 }],
  ["food in special care", "special_care", b("battery", "food_waste"), { score: 90, grade: "A", seg: false, rec: 0, risk: 0 }],
  ["unknown ignored", "dry", b("unknown", "pet_bottle"), { score: 100, grade: "A", seg: true, rec: 0.5, risk: 0 }],
  ["abstained item not penalised", "dry", [{ label: "battery", needsHuman: true }, { label: "pet_bottle" }], { score: 100, grade: "A", seg: true, rec: 0.5, risk: 0, review: true }],
  ["score floors at 0", "dry", b("battery", "battery", "battery"), { score: 0, grade: "D", seg: false, rec: 0, risk: 0 }],
  ["empty bag", "dry", [], { score: 100, grade: "A", seg: true, rec: 0, risk: 0 }],
  ["metal + paper + wrapper", "dry", b("metal_can", "paper_newspaper", "multilayer_wrapper"), { score: 100, grade: "A", seg: true, rec: 2.25, risk: 0 }],
];

describe("scoreBag", () => {
  for (const [name, declared, items, e] of fixtures) {
    it(name, () => {
      const v = scoreBag(declared, items, P);
      expect(v.score).toBe(e.score);
      expect(v.grade).toBe(e.grade);
      expect(v.segregated).toBe(e.seg);
      expect(v.inrRecoverable).toBeCloseTo(e.rec, 5);
      expect(v.inrAtRisk).toBeCloseTo(e.risk, 5);
      expect(v.needsReview).toBe(e.review ?? false);
    });
  }
  it("marks unknown labels unrecognised", () => {
    expect(scoreBag("dry", b("nonsense"), P).items[0].recognised).toBe(false);
  });
});

describe("catalog", () => {
  it("has unique labels and full translations", () => {
    const labels = P.items.map((x) => x.label);
    expect(new Set(labels).size).toBe(labels.length);
    for (const item of P.items)
      for (const l of LANGS) {
        expect(item.name[l], `${item.label} name ${l}`).toBeTruthy();
        expect(item.explain[l], `${item.label} explain ${l}`).toBeTruthy();
        expect(item.fix[l], `${item.label} fix ${l}`).toBeTruthy();
      }
    for (const s of STREAMS) for (const l of LANGS) expect(P.streams[s].name[l]).toBeTruthy();
  });
});
