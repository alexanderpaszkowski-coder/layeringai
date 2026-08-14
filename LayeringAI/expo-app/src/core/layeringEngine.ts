import { allNotes, FAMILY_DISPLAY_NAME } from "./types";
import type { Fragrance, FragranceFamily, LayeringSuggestion } from "./types";

/**
 * Unique, unordered family pair scores (0 to 100), based on common
 * fragrance layering guidance (e.g. bright top notes over grounded bases,
 * shared warm bases blending cleanly). Mirrors the same table used by the
 * native LayeringCore engine.
 */
const FAMILY_PAIRS: Array<[FragranceFamily, FragranceFamily, number]> = [
  ["amber", "amber", 75], ["amber", "aquatic", 45], ["amber", "aromatic", 78],
  ["amber", "citrus", 60], ["amber", "floral", 65], ["amber", "gourmand", 85],
  ["amber", "green", 55], ["amber", "musk", 90], ["amber", "spicy", 88],
  ["amber", "woody", 90],
  ["aquatic", "aquatic", 65], ["aquatic", "aromatic", 70], ["aquatic", "citrus", 75],
  ["aquatic", "floral", 68], ["aquatic", "gourmand", 38], ["aquatic", "green", 80],
  ["aquatic", "musk", 60], ["aquatic", "spicy", 40], ["aquatic", "woody", 62],
  ["aromatic", "aromatic", 65], ["aromatic", "citrus", 80], ["aromatic", "floral", 60],
  ["aromatic", "gourmand", 58], ["aromatic", "green", 80], ["aromatic", "musk", 72],
  ["aromatic", "spicy", 82], ["aromatic", "woody", 88],
  ["citrus", "citrus", 70], ["citrus", "floral", 65], ["citrus", "gourmand", 50],
  ["citrus", "green", 78], ["citrus", "musk", 60], ["citrus", "spicy", 55],
  ["citrus", "woody", 85],
  ["floral", "floral", 68], ["floral", "gourmand", 62], ["floral", "green", 82],
  ["floral", "musk", 78], ["floral", "spicy", 60], ["floral", "woody", 68],
  ["gourmand", "gourmand", 70], ["gourmand", "green", 50], ["gourmand", "musk", 80],
  ["gourmand", "spicy", 82], ["gourmand", "woody", 80],
  ["green", "green", 62], ["green", "musk", 68], ["green", "spicy", 58],
  ["green", "woody", 75],
  ["musk", "musk", 72], ["musk", "spicy", 78], ["musk", "woody", 88],
  ["spicy", "spicy", 65], ["spicy", "woody", 85],
  ["woody", "woody", 70],
];

const familyScoreLookup: Partial<Record<FragranceFamily, Partial<Record<FragranceFamily, number>>>> = {};
for (const [a, b, score] of FAMILY_PAIRS) {
  (familyScoreLookup[a] ??= {})[b] = score;
  (familyScoreLookup[b] ??= {})[a] = score;
}

export function familyScore(a: FragranceFamily, b: FragranceFamily): number {
  return familyScoreLookup[a]?.[b] ?? 50;
}

function noteOverlapScore(a: Fragrance, b: Fragrance): number {
  const setA = new Set(allNotes(a).map((note) => note.toLowerCase()));
  const setB = new Set(allNotes(b).map((note) => note.toLowerCase()));
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const note of setA) if (setB.has(note)) intersection += 1;
  const union = new Set([...setA, ...setB]).size;
  if (union === 0) return 0;
  return Math.round((intersection / union) * 100);
}

const pairKey = (a: FragranceFamily, b: FragranceFamily) => [a, b].sort().join("-");

const FAMILY_PAIR_RATIONALE: Record<string, string> = {
  [pairKey("citrus", "woody")]: "Bright citrus opens into a grounded, woody base.",
  [pairKey("citrus", "aromatic")]: "Fresh citrus and aromatic herbs feel effortless together.",
  [pairKey("citrus", "green")]: "Two fresh, crisp profiles that layer without competing.",
  [pairKey("aromatic", "woody")]: "Herbal aromatics settle nicely into warm woods.",
  [pairKey("aromatic", "spicy")]: "Aromatic herbs and gentle spice build natural depth.",
  [pairKey("woody", "amber")]: "Classic pairing. Woods and amber share a warm, resinous core.",
  [pairKey("woody", "musk")]: "Soft musk rounds out a woody base for a close, skin-like feel.",
  [pairKey("woody", "spicy")]: "Spice adds lift to a grounded woody foundation.",
  [pairKey("amber", "spicy")]: "Warm amber and spice combine into a rich, cozy accord.",
  [pairKey("amber", "gourmand")]: "Amber's warmth and gourmand sweetness blend seamlessly.",
  [pairKey("amber", "musk")]: "Amber and musk share a soft, skin-warm base.",
  [pairKey("spicy", "gourmand")]: "Spice brings edge to a sweeter gourmand base.",
  [pairKey("floral", "green")]: "Floral notes feel natural against a crisp green backdrop.",
  [pairKey("floral", "musk")]: "Musk gives florals a soft, lingering finish.",
  [pairKey("gourmand", "musk")]: "Sweetness and musk blend into a warm, soft signature.",
  [pairKey("aquatic", "green")]: "Both are light and crisp, layering cleanly with no clash.",
  [pairKey("aquatic", "citrus")]: "Two fresh profiles that stay light and easy to wear.",
};

function rationale(base: Fragrance, candidate: Fragrance, family: number): string {
  const baseSetBase = new Set(base.baseNotes.map((note) => note.toLowerCase()));
  const sharedBase = candidate.baseNotes.find((note) => baseSetBase.has(note.toLowerCase()));
  if (sharedBase) {
    return `Shares a warm ${sharedBase.toLowerCase()} base note.`;
  }

  const baseSetAny = new Set(allNotes(base).map((note) => note.toLowerCase()));
  const sharedAny = allNotes(candidate).find((note) => baseSetAny.has(note.toLowerCase()));
  if (sharedAny) {
    return `Both feature ${sharedAny.toLowerCase()}.`;
  }

  const phrase = FAMILY_PAIR_RATIONALE[pairKey(base.family, candidate.family)];
  if (phrase) return phrase;

  if (family >= 70) {
    return `${FAMILY_DISPLAY_NAME[base.family]} and ${FAMILY_DISPLAY_NAME[candidate.family]} layer well together.`;
  } else if (family >= 50) {
    return `A gentle contrast between ${FAMILY_DISPLAY_NAME[base.family].toLowerCase()} and ${FAMILY_DISPLAY_NAME[
      candidate.family
    ].toLowerCase()}.`;
  }
  return "An unconventional pairing. Try a light hand with one of the two.";
}

/**
 * Seeded demo pairs flagged as reviewed and approved by a scent expert.
 * This is a placeholder for a future feature where real experts curate and
 * approve specific fragrance combinations.
 */
const EXPERT_APPROVED_PAIRS: Array<[string, string]> = [
  ["dior-eau-sauvage", "tom-ford-oud-wood"],
  ["viktor-and-rolf-spicebomb", "tom-ford-tobacco-vanille"],
  ["le-labo-santal-33", "narciso-rodriguez-for-him"],
];

function isExpertApproved(idA: string, idB: string): boolean {
  return EXPERT_APPROVED_PAIRS.some(
    ([x, y]) => (x === idA && y === idB) || (x === idB && y === idA)
  );
}

export function scorePair(base: Fragrance, candidate: Fragrance): { score: number; rationale: string } {
  const family = familyScore(base.family, candidate.family);
  const overlap = noteOverlapScore(base, candidate);
  const blended = Math.round(family * 0.65 + overlap * 0.35);
  return {
    score: Math.min(Math.max(blended, 0), 100),
    rationale: rationale(base, candidate, family),
  };
}

export function layeringSuggestions(
  base: Fragrance,
  candidates: Fragrance[],
  limit = 5
): LayeringSuggestion[] {
  return candidates
    .filter((candidate) => candidate.id !== base.id)
    .map((candidate) => {
      const { score, rationale: why } = scorePair(base, candidate);
      return {
        fragrance: candidate,
        score,
        rationale: why,
        expertApproved: isExpertApproved(base.id, candidate.id),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
