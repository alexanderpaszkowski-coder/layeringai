import type { Fragrance, FragranceFamily } from "../types";

/**
 * How a fragrance's concentration is marketed. Kept forward-compatible at
 * decode time (see `decode.ts`): an unrecognized raw value normalizes to
 * `"unspecified"` instead of corrupting the whole catalog load.
 */
export type Concentration =
  | "extraitDeParfum"
  | "parfum"
  | "eauDeParfum"
  | "eauDeToilette"
  | "eauDeCologne"
  | "elixir"
  | "unspecified";

export const CONCENTRATION_ABBREVIATION: Record<Concentration, string> = {
  extraitDeParfum: "Extrait",
  parfum: "Parfum",
  eauDeParfum: "EDP",
  eauDeToilette: "EDT",
  eauDeCologne: "EDC",
  elixir: "Elixir",
  unspecified: "",
};

export type GenderMarketing = "masculine" | "feminine" | "unisex" | "unspecified";

/** Market lifecycle status, independent of data trust (see `VerificationStatus`). */
export type CatalogStatus = "active" | "discontinued" | "limitedEdition" | "reformulated" | "unknown";

/**
 * Trust level for a canonical fragrance record.
 *
 * - `verified`: authoritative manufacturer data, or sufficiently strong corroborated data.
 * - `highConfidence`: multiple reliable sources agree but no authoritative first-party source was available.
 * - `discovered`: automatically created from a scan/research process but not trusted enough to become canonical yet.
 * - `needsReview`: conflicting or incomplete information.
 *
 * Nothing in the migration or discovery pipeline is allowed to assign
 * `"verified"` on its own.
 */
export type VerificationStatus = "verified" | "highConfidence" | "discovered" | "needsReview";

export type SourceType =
  | "officialManufacturer"
  | "licensedDatabase"
  | "multiSourceConsensus"
  | "secondarySource"
  | "aiInference"
  | "manualImport";

/** Source priority used to resolve disagreements. Lower wins. */
export type AuthorityLevel = 1 | 2 | 3 | 4 | 5;

export const AUTHORITY_LEVEL: Record<SourceType, AuthorityLevel> = {
  officialManufacturer: 1,
  licensedDatabase: 2,
  multiSourceConsensus: 3,
  secondarySource: 4,
  manualImport: 4,
  aiInference: 5,
};

/** One source's claim about the value of one field on one fragrance. */
export interface SourceRecord {
  sourceType: SourceType;
  sourceName: string;
  sourceURL: string | null;
  /** The `CanonicalFragrance` field this claim is about (e.g. "topNotes"). */
  field: string;
  /** The asserted value, serialized as a plain string for storage/comparison. */
  value: string;
  retrievedAt: string;
  authorityLevel: AuthorityLevel;
  confidence: number;
}

/**
 * A fragrance note as recorded by a source, alongside its resolved
 * canonical id (see `noteTaxonomy.ts`). Keeps the natural source text (e.g.
 * "Sicilian lemon") for display while matching/scoring can operate on the
 * canonical id (e.g. "lemon").
 */
export interface NoteReference {
  raw: string;
  noteId: string;
}

/**
 * A single fragrance **variant** in the canonical catalog — the source of
 * truth for fragrance *facts*. This does not know anything about layering
 * compatibility; that is derived by `layeringEngine.ts`, never stored here.
 *
 * Fragrance variants (different concentrations, flankers, reissues) are
 * always separate records with distinct ids, e.g. `dior-sauvage-edt-2015`
 * and `dior-sauvage-edp-2018` are two records, never one collapsed entry.
 */
export interface CanonicalFragrance {
  /**
   * Stable, deterministic identifier. Also the persistence key user
   * collections reference (`ownedFragranceIds`), so ids for already-shipped
   * records must never change once assigned.
   */
  id: string;
  brand: string;
  /** The product line name, without concentration (e.g. "Sauvage"). */
  name: string;
  /** The full display name shown in the UI (e.g. "Sauvage Eau de Toilette"). */
  displayName: string;
  concentration: Concentration;
  releaseYear: number | null;
  genderMarketing: GenderMarketing;
  /** Ordered scent families, most dominant first. */
  family: FragranceFamily[];
  /** Canonical accord ids (see `accordTaxonomy.ts`), kept distinct from notes. */
  accords: string[];
  perfumers: string[];
  topNotes: NoteReference[];
  heartNotes: NoteReference[];
  baseNotes: NoteReference[];
  status: CatalogStatus;
  verificationStatus: VerificationStatus;
  /** Coarse 0...1 confidence rollup; per-field detail lives in `sourceRecords`. */
  confidence: number;
  /** Alternate names/spellings that resolve to this record (e.g. "BDC"). */
  aliases: string[];
  imageURL: string | null;
  sourceRecords: SourceRecord[];
  createdAt: string;
  updatedAt: string;
}

export function allNoteReferences(fragrance: CanonicalFragrance): NoteReference[] {
  return [...fragrance.topNotes, ...fragrance.heartNotes, ...fragrance.baseNotes];
}

/** Falls back to `"woody"` for the (invalid) case of a record with no family. */
export function primaryFamily(fragrance: CanonicalFragrance): FragranceFamily {
  return fragrance.family[0] ?? "woody";
}

export function searchableNames(fragrance: CanonicalFragrance): string[] {
  return [fragrance.displayName, `${fragrance.brand} ${fragrance.name}`, fragrance.name, ...fragrance.aliases];
}

/** Adapts a canonical record to the legacy `Fragrance` shape the current
 * engine/UI understand. `displayName` becomes `Fragrance.name` so distinct
 * variants render as distinct entries without UI changes. `intensity` has
 * no canonical equivalent (unused demo data) and is set to a neutral
 * constant purely to satisfy the legacy type. */
export function legacyFragranceFrom(canonical: CanonicalFragrance): Fragrance {
  return {
    id: canonical.id,
    name: canonical.displayName,
    brand: canonical.brand,
    family: primaryFamily(canonical),
    topNotes: canonical.topNotes.map((note) => note.raw),
    midNotes: canonical.heartNotes.map((note) => note.raw),
    baseNotes: canonical.baseNotes.map((note) => note.raw),
    intensity: 3,
  };
}
