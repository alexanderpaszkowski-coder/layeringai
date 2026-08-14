import rawCatalog from "./catalog.json";
import type { CanonicalFragrance } from "./canonicalTypes";
import { legacyFragranceFrom, searchableNames } from "./canonicalTypes";
import { normalizeCanonicalFragrance } from "./decode";
import type { Fragrance, FragranceFamily } from "../types";
import { fragranceDisplayTitle } from "../types";

/**
 * Read access to the fragrance catalog.
 *
 * Screens/components should import from here rather than reaching into
 * `catalog.json` directly, so the data source can evolve (bundled seed
 * catalog today; bundled + remote canonical catalog + local cache later)
 * without call sites changing. This module currently implements a local
 * repository only (bundled seed catalog). A remote catalog client plus a
 * composite local -> remote -> discovery lookup is the planned Phase 4
 * extension point, intentionally not built yet (see architecture notes in
 * the repo root README).
 */

/** All canonical fragrance records, sorted for stable display order. */
export const allCanonicalFragrances: CanonicalFragrance[] = (rawCatalog as unknown[])
  .map(normalizeCanonicalFragrance)
  .sort((a, b) => a.displayName.localeCompare(b.displayName));

const byId = new Map(allCanonicalFragrances.map((fragrance) => [fragrance.id, fragrance]));

export function canonicalFragranceById(id: string): CanonicalFragrance | undefined {
  return byId.get(id);
}

/** Matches by display name, brand, plain name, or alias (case-insensitive substring). */
export function searchCanonicalFragrances(query: string): CanonicalFragrance[] {
  const trimmed = query.trim();
  if (!trimmed) return allCanonicalFragrances;
  const lowered = trimmed.toLowerCase();
  return allCanonicalFragrances.filter((fragrance) =>
    searchableNames(fragrance).some((name) => name.toLowerCase().includes(lowered))
  );
}

// MARK: Legacy-compatible surface
//
// These mirror the previous `core/database.ts` exports so `layeringEngine.ts`,
// `fuzzyMatcher.ts`, and today's screens keep working unchanged while the
// canonical model becomes the real source of truth underneath. A future
// engine upgrade is expected to consume `CanonicalFragrance` directly and
// retire this surface.

/** The bundled, curated fragrance dataset, adapted to the legacy `Fragrance` shape. */
export const allFragrances: Fragrance[] = allCanonicalFragrances.map(legacyFragranceFrom);

export function fragranceById(id: string): Fragrance | undefined {
  const canonical = byId.get(id);
  return canonical ? legacyFragranceFrom(canonical) : undefined;
}

export function searchFragrances(query: string): Fragrance[] {
  return searchCanonicalFragrances(query).map(legacyFragranceFrom);
}

export function fragrancesInFamily(family: FragranceFamily): Fragrance[] {
  return allFragrances.filter((fragrance) => fragrance.family === family);
}

// Re-exported for parity with the previous `database.ts` API surface, kept
// here rather than duplicated at call sites.
export { fragranceDisplayTitle };
