import { fragranceDisplayTitle } from "./types";
import type { Fragrance, FragranceMatch } from "./types";

/**
 * A confidence threshold below which a match is considered too weak to
 * present as a confident result, and the caller should fall back to
 * manual search instead.
 */
export const CONFIDENT_THRESHOLD = 0.45;

export function tokenize(text: string): string[] {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .trim();
  if (!cleaned) return [];
  return cleaned.split(/\s+/).filter((token) => token.length > 1);
}

function tokenOverlapScore(a: string[], b: string[]): number {
  const setA = new Set(a);
  const setB = new Set(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const token of setA) if (setB.has(token)) intersection += 1;
  const union = new Set([...setA, ...setB]).size;
  if (union === 0) return 0;
  return intersection / union;
}

export function levenshteinDistance(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let previousRow = Array.from({ length: b.length + 1 }, (_, i) => i);
  let currentRow = new Array<number>(b.length + 1).fill(0);

  for (let i = 1; i <= a.length; i += 1) {
    currentRow[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      if (a[i - 1] === b[j - 1]) {
        currentRow[j] = previousRow[j - 1];
      } else {
        currentRow[j] = Math.min(previousRow[j] + 1, currentRow[j - 1] + 1, previousRow[j - 1] + 1);
      }
    }
    [previousRow, currentRow] = [currentRow, previousRow];
  }

  return previousRow[b.length];
}

function normalizedEditDistanceScore(a: string, b: string): number {
  if (!a || !b) return 0;
  const distance = levenshteinDistance(a, b);
  const maxLength = Math.max(a.length, b.length);
  if (maxLength === 0) return 0;
  return 1 - distance / maxLength;
}

/**
 * Matches noisy, real-world OCR text (read off a fragrance label) against
 * the local fragrance database using token overlap and edit distance.
 *
 * This intentionally does not attempt true image-based product
 * recognition. It reads whatever text is available and finds the closest
 * name/brand match on device.
 */
export function bestMatches(
  rawText: string,
  fragrances: Fragrance[],
  limit = 3
): FragranceMatch[] {
  const queryTokens = tokenize(rawText);
  if (queryTokens.length === 0) return [];
  const normalizedQuery = queryTokens.join(" ");

  return fragrances
    .map((fragrance) => {
      const candidateTokens = tokenize(fragranceDisplayTitle(fragrance));
      const candidateNormalized = candidateTokens.join(" ");
      const overlap = tokenOverlapScore(queryTokens, candidateTokens);
      const distance = normalizedEditDistanceScore(normalizedQuery, candidateNormalized);
      const confidence = Math.min(Math.max(overlap * 0.6 + distance * 0.4, 0), 1);
      return { fragrance, confidence };
    })
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, limit);
}
