import type { SourceRecord } from "./canonicalTypes";

/**
 * Resolves which `SourceRecord` should win when several disagree about the
 * same field, using the configured authority priority order (ties broken by
 * higher confidence, then most recently retrieved). Mirrors
 * `SourceRecordResolver` in Swift.
 */
export function resolvedRecord(field: string, records: SourceRecord[]): SourceRecord | undefined {
  return records
    .filter((record) => record.field === field)
    .sort((a, b) => {
      if (a.authorityLevel !== b.authorityLevel) return a.authorityLevel - b.authorityLevel;
      if (a.confidence !== b.confidence) return b.confidence - a.confidence;
      return new Date(b.retrievedAt).getTime() - new Date(a.retrievedAt).getTime();
    })[0];
}

/** Whether two or more sources disagree about the value of `field`. */
export function hasConflict(field: string, records: SourceRecord[]): boolean {
  const values = new Set(records.filter((record) => record.field === field).map((record) => record.value));
  return values.size > 1;
}
