import { describe, expect, it } from "vitest";
import { bestMatches, CONFIDENT_THRESHOLD, levenshteinDistance } from "../fuzzyMatcher";
import type { Fragrance } from "../types";

const sampleFragrances: Fragrance[] = [
  {
    id: "dior-eau-sauvage",
    name: "Eau Sauvage",
    brand: "Dior",
    family: "citrus",
    topNotes: ["bergamot"],
    midNotes: ["jasmine"],
    baseNotes: ["vetiver"],
    intensity: 3,
  },
  {
    id: "chanel-bleu-de-chanel-edt",
    name: "Bleu de Chanel EDT",
    brand: "Chanel",
    family: "citrus",
    topNotes: ["grapefruit"],
    midNotes: ["ginger"],
    baseNotes: ["cedar"],
    intensity: 3,
  },
];

describe("fuzzyMatcher", () => {
  it("matches an exact name with high confidence", () => {
    const matches = bestMatches("Dior Eau Sauvage", sampleFragrances);
    expect(matches[0]?.fragrance.id).toBe("dior-eau-sauvage");
    expect(matches[0]?.confidence).toBeGreaterThanOrEqual(CONFIDENT_THRESHOLD);
  });

  it("still finds the closest match from noisy OCR text", () => {
    const matches = bestMatches("D1OR  EAU SAUVACE  eau de toilette", sampleFragrances);
    expect(matches[0]?.fragrance.id).toBe("dior-eau-sauvage");
  });

  it("produces low confidence for unrelated text", () => {
    const matches = bestMatches("xyz completely unrelated words", sampleFragrances);
    expect(matches[0]?.confidence ?? 1).toBeLessThan(CONFIDENT_THRESHOLD);
  });

  it("returns no matches for an empty query", () => {
    expect(bestMatches("   ", sampleFragrances)).toHaveLength(0);
  });

  it("computes levenshtein distance correctly", () => {
    expect(levenshteinDistance("sauvage", "sauvage")).toBe(0);
    expect(levenshteinDistance("sauvage", "sauvace")).toBe(1);
  });
});
