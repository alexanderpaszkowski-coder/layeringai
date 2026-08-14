import { describe, expect, it } from "vitest";
import { allFragrances, fragranceById } from "../catalog/fragranceRepository";
import { familyScore, layeringSuggestions, scorePair } from "../layeringEngine";
import { FRAGRANCE_FAMILIES } from "../types";
import type { Fragrance } from "../types";

function makeFragrance(overrides: Partial<Fragrance> & { id: string }): Fragrance {
  return {
    name: overrides.id,
    brand: "Test",
    family: "citrus",
    topNotes: [],
    midNotes: [],
    baseNotes: [],
    intensity: 3,
    ...overrides,
  };
}

describe("layeringEngine", () => {
  it("scores the strongest heuristic family pair higher than a weak one", () => {
    const base = makeFragrance({ id: "base", family: "woody" });
    const complementary = makeFragrance({ id: "complementary", family: "amber" });
    const weak = makeFragrance({ id: "weak", family: "aquatic" });

    const goodScore = scorePair(base, complementary).score;
    const weakScore = scorePair(base, weak).score;

    expect(goodScore).toBeGreaterThan(weakScore);
    expect(familyScore("woody", "amber")).toBeGreaterThanOrEqual(85);
    expect(familyScore("woody", "aquatic")).toBeLessThanOrEqual(65);
  });

  it("boosts the score and rationale when a base note is shared", () => {
    const base = makeFragrance({ id: "base", family: "citrus", baseNotes: ["musk", "amber"] });
    const sharesBase = makeFragrance({ id: "shares", family: "citrus", baseNotes: ["musk", "cedar"] });
    const noShared = makeFragrance({ id: "none", family: "citrus", baseNotes: ["oud"] });

    const sharedResult = scorePair(base, sharesBase);
    const noSharedResult = scorePair(base, noShared);

    expect(sharedResult.score).toBeGreaterThan(noSharedResult.score);
    expect(sharedResult.rationale.toLowerCase()).toContain("musk");
  });

  it("excludes the base fragrance and sorts suggestions descending", () => {
    const base = makeFragrance({ id: "base", family: "woody" });
    const candidates = [
      base,
      makeFragrance({ id: "amber-one", family: "amber" }),
      makeFragrance({ id: "aquatic-one", family: "aquatic" }),
      makeFragrance({ id: "musk-one", family: "musk" }),
    ];

    const suggestions = layeringSuggestions(base, candidates, 10);

    expect(suggestions.some((suggestion) => suggestion.fragrance.id === base.id)).toBe(false);
    const scores = suggestions.map((suggestion) => suggestion.score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });

  it("respects the suggestion limit", () => {
    const base = makeFragrance({ id: "base", family: "woody" });
    const candidates = Array.from({ length: 20 }, (_, index) =>
      makeFragrance({
        id: `candidate-${index}`,
        family: FRAGRANCE_FAMILIES[index % FRAGRANCE_FAMILIES.length],
      })
    );

    expect(layeringSuggestions(base, candidates, 3)).toHaveLength(3);
  });

  it("flags the seeded expert approved pair", () => {
    const eauSauvage = fragranceById("dior-eau-sauvage");
    const oudWood = fragranceById("tom-ford-oud-wood");
    expect(eauSauvage).toBeDefined();
    expect(oudWood).toBeDefined();
    if (!eauSauvage || !oudWood) return;

    const suggestions = layeringSuggestions(eauSauvage, allFragrances, allFragrances.length);
    const match = suggestions.find((suggestion) => suggestion.fragrance.id === oudWood.id);

    expect(match).toBeDefined();
    expect(match?.expertApproved).toBe(true);
  });

  it("produces a valid score and dash-free rationale for every family pair", () => {
    for (const a of FRAGRANCE_FAMILIES) {
      for (const b of FRAGRANCE_FAMILIES) {
        const base = makeFragrance({ id: "a", family: a });
        const candidate = makeFragrance({ id: "b", family: b });
        const { score, rationale } = scorePair(base, candidate);
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
        expect(rationale.length).toBeGreaterThan(0);
        expect(rationale).not.toContain("\u2014");
      }
    }
  });
});

describe("database", () => {
  it("loads all 92 catalog fragrances (90 legacy + 2 Sauvage variants) with unique ids", () => {
    expect(allFragrances.length).toBe(92);
    const ids = new Set(allFragrances.map((fragrance) => fragrance.id));
    expect(ids.size).toBe(allFragrances.length);
  });
});
