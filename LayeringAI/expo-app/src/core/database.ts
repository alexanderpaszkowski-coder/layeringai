import rawFragrances from "./fragrances.json";
import type { Fragrance, FragranceFamily } from "./types";
import { fragranceDisplayTitle } from "./types";

/**
 * The bundled, curated fragrance dataset. Notes and family assignments are
 * an approximate summary compiled for demonstration purposes, not an
 * official or verified reference from any fragrance house.
 */
export const allFragrances: Fragrance[] = (rawFragrances as Fragrance[])
  .slice()
  .sort((a, b) => fragranceDisplayTitle(a).localeCompare(fragranceDisplayTitle(b)));

const byId = new Map(allFragrances.map((fragrance) => [fragrance.id, fragrance]));

export function fragranceById(id: string): Fragrance | undefined {
  return byId.get(id);
}

export function searchFragrances(query: string): Fragrance[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return allFragrances;
  return allFragrances.filter(
    (fragrance) =>
      fragrance.name.toLowerCase().includes(trimmed) ||
      fragrance.brand.toLowerCase().includes(trimmed)
  );
}

export function fragrancesInFamily(family: FragranceFamily): Fragrance[] {
  return allFragrances.filter((fragrance) => fragrance.family === family);
}
