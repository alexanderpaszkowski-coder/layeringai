import type {
  AuthorityLevel,
  CanonicalFragrance,
  CatalogStatus,
  Concentration,
  GenderMarketing,
  NoteReference,
  SourceRecord,
  SourceType,
  VerificationStatus,
} from "./canonicalTypes";
import { AUTHORITY_LEVEL } from "./canonicalTypes";

/**
 * Runtime-lenient normalization of raw JSON into `CanonicalFragrance`.
 *
 * Mirrors the Swift side's forward-compatible `init(from:)` decoders:
 * unrecognized enum-like values fall back to a safe default instead of
 * throwing, so a record with a value this build doesn't know about (e.g.
 * from a future remote catalog) never corrupts the whole catalog load.
 */

const CONCENTRATIONS = new Set<Concentration>([
  "extraitDeParfum",
  "parfum",
  "eauDeParfum",
  "eauDeToilette",
  "eauDeCologne",
  "elixir",
  "unspecified",
]);

const GENDER_MARKETINGS = new Set<GenderMarketing>(["masculine", "feminine", "unisex", "unspecified"]);

const CATALOG_STATUSES = new Set<CatalogStatus>(["active", "discontinued", "limitedEdition", "reformulated", "unknown"]);

const VERIFICATION_STATUSES = new Set<VerificationStatus>(["verified", "highConfidence", "discovered", "needsReview"]);

const SOURCE_TYPES = new Set<SourceType>([
  "officialManufacturer",
  "licensedDatabase",
  "multiSourceConsensus",
  "secondarySource",
  "aiInference",
  "manualImport",
]);

function normalizeConcentration(value: unknown): Concentration {
  return typeof value === "string" && CONCENTRATIONS.has(value as Concentration) ? (value as Concentration) : "unspecified";
}

function normalizeGenderMarketing(value: unknown): GenderMarketing {
  return typeof value === "string" && GENDER_MARKETINGS.has(value as GenderMarketing)
    ? (value as GenderMarketing)
    : "unspecified";
}

function normalizeCatalogStatus(value: unknown): CatalogStatus {
  return typeof value === "string" && CATALOG_STATUSES.has(value as CatalogStatus) ? (value as CatalogStatus) : "unknown";
}

/** Unrecognized values fall back to `"needsReview"`, never `"verified"`. */
function normalizeVerificationStatus(value: unknown): VerificationStatus {
  return typeof value === "string" && VERIFICATION_STATUSES.has(value as VerificationStatus)
    ? (value as VerificationStatus)
    : "needsReview";
}

function normalizeSourceType(value: unknown): SourceType {
  return typeof value === "string" && SOURCE_TYPES.has(value as SourceType) ? (value as SourceType) : "aiInference";
}

function normalizeNoteReference(raw: unknown): NoteReference {
  const value = (raw ?? {}) as Partial<NoteReference>;
  return { raw: String(value.raw ?? ""), noteId: String(value.noteId ?? "") };
}

function normalizeAuthorityLevel(rawValue: unknown, sourceType: SourceType): AuthorityLevel {
  if (typeof rawValue === "number" && rawValue >= 1 && rawValue <= 5) {
    return rawValue as AuthorityLevel;
  }
  return AUTHORITY_LEVEL[sourceType];
}

function normalizeSourceRecord(raw: unknown): SourceRecord {
  const value = (raw ?? {}) as Partial<SourceRecord>;
  const sourceType = normalizeSourceType(value.sourceType);
  return {
    sourceType,
    sourceName: String(value.sourceName ?? ""),
    sourceURL: value.sourceURL ?? null,
    field: String(value.field ?? ""),
    value: String(value.value ?? ""),
    retrievedAt: String(value.retrievedAt ?? ""),
    authorityLevel: normalizeAuthorityLevel(value.authorityLevel, sourceType),
    confidence: typeof value.confidence === "number" ? value.confidence : 0,
  };
}

export function normalizeCanonicalFragrance(raw: unknown): CanonicalFragrance {
  const value = (raw ?? {}) as Record<string, unknown>;
  return {
    id: String(value.id ?? ""),
    brand: String(value.brand ?? ""),
    name: String(value.name ?? ""),
    displayName: String(value.displayName ?? value.name ?? ""),
    concentration: normalizeConcentration(value.concentration),
    releaseYear: typeof value.releaseYear === "number" ? value.releaseYear : null,
    genderMarketing: normalizeGenderMarketing(value.genderMarketing),
    family: Array.isArray(value.family) ? (value.family as CanonicalFragrance["family"]) : [],
    accords: Array.isArray(value.accords) ? value.accords.map(String) : [],
    perfumers: Array.isArray(value.perfumers) ? value.perfumers.map(String) : [],
    topNotes: Array.isArray(value.topNotes) ? value.topNotes.map(normalizeNoteReference) : [],
    heartNotes: Array.isArray(value.heartNotes) ? value.heartNotes.map(normalizeNoteReference) : [],
    baseNotes: Array.isArray(value.baseNotes) ? value.baseNotes.map(normalizeNoteReference) : [],
    status: normalizeCatalogStatus(value.status),
    verificationStatus: normalizeVerificationStatus(value.verificationStatus),
    confidence: typeof value.confidence === "number" ? value.confidence : 0,
    aliases: Array.isArray(value.aliases) ? value.aliases.map(String) : [],
    imageURL: (value.imageURL as string | null | undefined) ?? null,
    sourceRecords: Array.isArray(value.sourceRecords) ? value.sourceRecords.map(normalizeSourceRecord) : [],
    createdAt: String(value.createdAt ?? ""),
    updatedAt: String(value.updatedAt ?? ""),
  };
}
