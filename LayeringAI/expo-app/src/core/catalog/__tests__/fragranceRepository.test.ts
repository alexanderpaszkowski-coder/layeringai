import { describe, expect, it } from "vitest";
import parityFixtures from "./fixtures/layering-parity-fixtures.json";
import { legacyFragranceFrom } from "../canonicalTypes";
import type { CanonicalFragrance } from "../canonicalTypes";
import {
  allCanonicalFragrances,
  canonicalFragranceById,
  fragranceById,
  searchCanonicalFragrances,
} from "../fragranceRepository";
import { scorePair } from "../../layeringEngine";

function searchAlias(query: string) {
  return searchCanonicalFragrances(query);
}

interface ParityFixture {
  baseId: string;
  candidateId: string;
  expectedScore: number;
  rationaleContains: string[];
}

describe("FragranceRepository (local)", () => {
  it("has no duplicate ids in the catalog", () => {
    const ids = allCanonicalFragrances.map((fragrance) => fragrance.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("contains the expected total after migration (90 legacy + 2 new Sauvage variants)", () => {
    expect(allCanonicalFragrances.length).toBe(92);
  });

  it("keeps Sauvage EDT and EDP as separate records, not collapsed", () => {
    const edt = canonicalFragranceById("dior-sauvage-edt-2015");
    const edp = canonicalFragranceById("dior-sauvage-edp-2018");

    expect(edt).toBeDefined();
    expect(edp).toBeDefined();
    expect(edt?.id).not.toBe(edp?.id);
    expect(edt?.baseNotes.map((n) => n.raw)).not.toEqual(edp?.baseNotes.map((n) => n.raw));
  });

  it("marks nothing verified except the explicitly hand-verified fixtures", () => {
    const verifiedIds = new Set(
      allCanonicalFragrances.filter((f: CanonicalFragrance) => f.verificationStatus === "verified").map((f) => f.id)
    );
    expect(verifiedIds).toEqual(
      new Set([
        "acqua-di-parma-colonia",
        "azzaro-pour-homme",
        "chanel-bleu-de-chanel-edt",
        "dior-sauvage-edt-2015",
        "dior-sauvage-edp-2018",
      ])
    );
  });

  it("marks migrated legacy records as needsReview, not verified", () => {
    const legacy = canonicalFragranceById("giorgio-armani-acqua-di-gio");
    expect(legacy?.verificationStatus).toBe("needsReview");
  });

  it("resolves a known alias to the canonical record", () => {
    const results = searchAlias("BDC");
    expect(results.some((f) => f.id === "chanel-bleu-de-chanel-edt")).toBe(true);
  });

  it("still matches by plain brand + name", () => {
    const results = searchAlias("Bleu de Chanel");
    expect(results.some((f) => f.id === "chanel-bleu-de-chanel-edt")).toBe(true);
  });

  it("returns nothing for a query that matches no fragrance", () => {
    expect(searchAlias("completely unrelated query text")).toHaveLength(0);
  });

  it("uses displayName so distinct variants render distinctly through the legacy adapter", () => {
    const edt = fragranceById("dior-sauvage-edt-2015");
    const edp = fragranceById("dior-sauvage-edp-2018");

    expect(edt?.name).toBe("Sauvage Eau de Toilette");
    expect(edp?.name).toBe("Sauvage Eau de Parfum");
    expect(edt?.name).not.toBe(edp?.name);
  });

  it("maps the primary family and heart notes to the legacy midNotes field", () => {
    const canonical: CanonicalFragrance = {
      id: "adapter-test",
      brand: "Test",
      name: "Test",
      displayName: "Test",
      concentration: "unspecified",
      releaseYear: null,
      genderMarketing: "unspecified",
      family: ["amber", "woody"],
      accords: [],
      perfumers: [],
      topNotes: [],
      heartNotes: [{ raw: "Jasmine", noteId: "jasmine" }],
      baseNotes: [],
      status: "active",
      verificationStatus: "needsReview",
      confidence: 0.5,
      aliases: [],
      imageURL: null,
      sourceRecords: [],
      createdAt: "2026-08-14T00:00:00Z",
      updatedAt: "2026-08-14T00:00:00Z",
    };
    const legacy = legacyFragranceFrom(canonical);

    expect(legacy.family).toBe("amber");
    expect(legacy.midNotes).toEqual(["Jasmine"]);
  });

  it("scores symmetrically regardless of which fragrance is the base", () => {
    const a = fragranceById("dior-sauvage-edt-2015")!;
    const b = fragranceById("chanel-bleu-de-chanel-edt")!;

    expect(scorePair(a, b).score).toBe(scorePair(b, a).score);
  });

  it("matches the shared Swift/TypeScript layering-score parity fixtures", () => {
    const fixtures = parityFixtures as ParityFixture[];
    expect(fixtures.length).toBeGreaterThan(0);

    for (const fixture of fixtures) {
      const base = fragranceById(fixture.baseId);
      const candidate = fragranceById(fixture.candidateId);
      expect(base).toBeDefined();
      expect(candidate).toBeDefined();
      if (!base || !candidate) continue;

      const { score, rationale } = scorePair(base, candidate);
      expect(score).toBe(fixture.expectedScore);
      for (const expectedSubstring of fixture.rationaleContains) {
        expect(rationale.toLowerCase()).toContain(expectedSubstring.toLowerCase());
      }
    }
  });
});
