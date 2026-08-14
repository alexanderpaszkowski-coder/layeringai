import { describe, expect, it } from "vitest";
import type { CanonicalFragrance } from "../canonicalTypes";
import { primaryFamily, searchableNames } from "../canonicalTypes";
import { normalizeCanonicalFragrance } from "../decode";

function makeCanonical(overrides: Partial<CanonicalFragrance> & { id: string }): CanonicalFragrance {
  return {
    brand: "Test Brand",
    name: "Test Fragrance",
    displayName: "Test Fragrance",
    concentration: "unspecified",
    releaseYear: null,
    genderMarketing: "unspecified",
    family: ["woody"],
    accords: [],
    perfumers: [],
    topNotes: [],
    heartNotes: [],
    baseNotes: [],
    status: "active",
    verificationStatus: "needsReview",
    confidence: 0.5,
    aliases: [],
    imageURL: null,
    sourceRecords: [],
    createdAt: "2026-08-14T00:00:00Z",
    updatedAt: "2026-08-14T00:00:00Z",
    ...overrides,
  };
}

describe("CanonicalFragrance", () => {
  it("treats different concentrations of the same product line as distinct records", () => {
    const edt = makeCanonical({
      id: "dior-sauvage-edt-2015",
      brand: "Dior",
      name: "Sauvage",
      displayName: "Sauvage Eau de Toilette",
      concentration: "eauDeToilette",
      baseNotes: [{ raw: "Ambroxan", noteId: "ambroxan" }, { raw: "Cedar", noteId: "cedar" }],
    });
    const edp = makeCanonical({
      id: "dior-sauvage-edp-2018",
      brand: "Dior",
      name: "Sauvage",
      displayName: "Sauvage Eau de Parfum",
      concentration: "eauDeParfum",
      baseNotes: [{ raw: "Ambroxan", noteId: "ambroxan" }, { raw: "Vanilla", noteId: "vanilla" }],
    });

    expect(edt.id).not.toBe(edp.id);
    expect(edt.displayName).not.toBe(edp.displayName);
    expect(edt.name).toBe(edp.name);
    expect(edt.baseNotes).not.toEqual(edp.baseNotes);
  });

  it("falls back to woody when a record has no listed family", () => {
    const fragrance = makeCanonical({ id: "no-family", family: [] });
    expect(primaryFamily(fragrance)).toBe("woody");
  });

  it("uses the most dominant listed family as primary", () => {
    const fragrance = makeCanonical({ id: "multi-family", family: ["amber", "aromatic"] });
    expect(primaryFamily(fragrance)).toBe("amber");
  });

  it("includes aliases and the plain brand+name form in searchable names", () => {
    const fragrance = makeCanonical({
      id: "chanel-bleu-de-chanel-edt",
      brand: "Chanel",
      name: "Bleu de Chanel",
      displayName: "Bleu de Chanel EDT",
      aliases: ["Bleu De Chanel", "BDC"],
    });

    const names = searchableNames(fragrance);
    expect(names).toContain("BDC");
    expect(names).toContain("Chanel Bleu de Chanel");
    expect(names).toContain("Bleu de Chanel EDT");
  });

  describe("malformed / incomplete data", () => {
    it("normalizes an unknown concentration to unspecified instead of throwing", () => {
      const normalized = normalizeCanonicalFragrance({
        id: "test",
        brand: "Test",
        name: "Test",
        concentration: "a-future-concentration",
      });
      expect(normalized.concentration).toBe("unspecified");
    });

    it("never normalizes an unknown verification status to verified", () => {
      const normalized = normalizeCanonicalFragrance({
        id: "test",
        brand: "Test",
        name: "Test",
        verificationStatus: "some-new-status",
      });
      expect(normalized.verificationStatus).toBe("needsReview");
    });

    it("normalizes unknown gender marketing and catalog status safely", () => {
      const normalized = normalizeCanonicalFragrance({
        id: "test",
        brand: "Test",
        name: "Test",
        genderMarketing: "nonbinary-future-value",
        status: "vintage-only",
      });
      expect(normalized.genderMarketing).toBe("unspecified");
      expect(normalized.status).toBe("unknown");
    });

    it("tolerates a completely empty/missing input without throwing", () => {
      expect(() => normalizeCanonicalFragrance({})).not.toThrow();
      expect(() => normalizeCanonicalFragrance(null)).not.toThrow();
    });
  });
});
