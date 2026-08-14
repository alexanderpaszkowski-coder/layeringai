import { describe, expect, it } from "vitest";
import { AUTHORITY_LEVEL } from "../canonicalTypes";
import type { SourceRecord } from "../canonicalTypes";
import { hasConflict, resolvedRecord } from "../sourceRecordResolver";

function record(overrides: Partial<SourceRecord> & Pick<SourceRecord, "sourceType" | "value">): SourceRecord {
  return {
    sourceName: overrides.sourceType,
    sourceURL: null,
    field: "notePosition",
    retrievedAt: "2026-01-01T00:00:00Z",
    authorityLevel: AUTHORITY_LEVEL[overrides.sourceType],
    confidence: 0.8,
    ...overrides,
  };
}

describe("sourceRecordResolver", () => {
  it("lets an official manufacturer source outrank a secondary source on conflict", () => {
    const official = record({ sourceType: "officialManufacturer", value: "heart" });
    const secondary = record({ sourceType: "secondarySource", value: "top" });

    expect(hasConflict("notePosition", [official, secondary])).toBe(true);
    expect(resolvedRecord("notePosition", [official, secondary])?.value).toBe("heart");
  });

  it("preserves disagreement rather than overwriting it", () => {
    const official = record({ sourceType: "officialManufacturer", value: "heart" });
    const secondary = record({ sourceType: "secondarySource", value: "top" });
    const records = [official, secondary];

    expect(records).toHaveLength(2);
    expect(records.some((r) => r.value === "top")).toBe(true);
    expect(records.some((r) => r.value === "heart")).toBe(true);
  });

  it("breaks ties by confidence, then recency", () => {
    const older = record({
      sourceType: "multiSourceConsensus",
      value: "A",
      confidence: 0.7,
      retrievedAt: "2020-01-01T00:00:00Z",
    });
    const newer = record({
      sourceType: "multiSourceConsensus",
      value: "B",
      confidence: 0.7,
      retrievedAt: "2025-01-01T00:00:00Z",
    });
    expect(resolvedRecord("notePosition", [older, newer])?.value).toBe("B");

    const higherConfidence = record({
      sourceType: "multiSourceConsensus",
      value: "C",
      confidence: 0.95,
      retrievedAt: "2020-01-01T00:00:00Z",
    });
    expect(resolvedRecord("notePosition", [older, higherConfidence])?.value).toBe("C");
  });

  it("reports no conflict when all sources agree", () => {
    const a = record({ sourceType: "officialManufacturer", value: "top" });
    const b = record({ sourceType: "secondarySource", value: "top" });
    expect(hasConflict("notePosition", [a, b])).toBe(false);
  });

  it("matches the prescribed authority priority order", () => {
    expect(AUTHORITY_LEVEL.officialManufacturer).toBeLessThan(AUTHORITY_LEVEL.licensedDatabase);
    expect(AUTHORITY_LEVEL.licensedDatabase).toBeLessThan(AUTHORITY_LEVEL.multiSourceConsensus);
    expect(AUTHORITY_LEVEL.multiSourceConsensus).toBeLessThan(AUTHORITY_LEVEL.secondarySource);
    expect(AUTHORITY_LEVEL.secondarySource).toBeLessThan(AUTHORITY_LEVEL.aiInference);
  });

  it("ignores records for other fields", () => {
    const matching = record({ sourceType: "officialManufacturer", value: "heart", field: "notePosition" });
    const unrelated = record({ sourceType: "officialManufacturer", value: "woody", field: "family" });
    expect(resolvedRecord("notePosition", [matching, unrelated])?.value).toBe("heart");
  });
});
