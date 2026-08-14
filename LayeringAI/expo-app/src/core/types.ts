export type FragranceFamily =
  | "citrus"
  | "aromatic"
  | "woody"
  | "amber"
  | "spicy"
  | "floral"
  | "gourmand"
  | "aquatic"
  | "green"
  | "musk";

export interface Fragrance {
  id: string;
  name: string;
  brand: string;
  family: FragranceFamily;
  topNotes: string[];
  midNotes: string[];
  baseNotes: string[];
  intensity: number;
}

export interface LayeringSuggestion {
  fragrance: Fragrance;
  score: number;
  rationale: string;
  expertApproved: boolean;
}

export interface FragranceMatch {
  fragrance: Fragrance;
  confidence: number;
}

export const FRAGRANCE_FAMILIES: FragranceFamily[] = [
  "citrus",
  "aromatic",
  "woody",
  "amber",
  "spicy",
  "floral",
  "gourmand",
  "aquatic",
  "green",
  "musk",
];

export const FAMILY_DISPLAY_NAME: Record<FragranceFamily, string> = {
  citrus: "Citrus",
  aromatic: "Aromatic",
  woody: "Woody",
  amber: "Amber",
  spicy: "Spicy",
  floral: "Floral",
  gourmand: "Gourmand",
  aquatic: "Aquatic",
  green: "Green",
  musk: "Musk",
};

export const FAMILY_ICON: Record<FragranceFamily, string> = {
  citrus: "sunny-outline",
  aromatic: "leaf-outline",
  woody: "trail-sign-outline",
  amber: "flame-outline",
  spicy: "sparkles-outline",
  floral: "flower-outline",
  gourmand: "cafe-outline",
  aquatic: "water-outline",
  green: "leaf-outline",
  musk: "moon-outline",
};

export function fragranceDisplayTitle(fragrance: Fragrance): string {
  return `${fragrance.brand} ${fragrance.name}`;
}

export function allNotes(fragrance: Fragrance): string[] {
  return [...fragrance.topNotes, ...fragrance.midNotes, ...fragrance.baseNotes];
}

/**
 * Fragrances are rated on a 1-5 intensity scale in the dataset. For display
 * (and for layering guidance, since stronger scents should usually anchor a
 * pairing rather than compete with it) that collapses to three simple tiers.
 */
export type IntensityLevel = 1 | 2 | 3;

export function intensityLevel(intensity: number): IntensityLevel {
  if (intensity <= 2) return 1;
  if (intensity === 3) return 2;
  return 3;
}

export const INTENSITY_LABEL: Record<IntensityLevel, string> = {
  1: "Light",
  2: "Moderate",
  3: "Strong",
};
