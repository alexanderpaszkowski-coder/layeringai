/**
 * A small, curated taxonomy of fragrance *accords* (blended impressions like
 * "woody" or "fresh spicy"), kept intentionally distinct from raw *notes*
 * (individual ingredients like "bergamot" or "sandalwood").
 */
export const KNOWN_ACCORDS: ReadonlySet<string> = new Set([
  "citrus",
  "aromatic",
  "woody",
  "amber",
  "spicy",
  "fresh-spicy",
  "warm-spicy",
  "floral",
  "gourmand",
  "aquatic",
  "green",
  "musk",
  "musky",
  "fresh",
  "sweet",
  "powdery",
  "leather",
  "smoky",
]);

export function canonicalAccordId(rawAccord: string): string {
  return rawAccord.trim().toLowerCase().replace(/\s+/g, "-");
}

export function isKnownAccord(accord: string): boolean {
  return KNOWN_ACCORDS.has(canonicalAccordId(accord));
}
