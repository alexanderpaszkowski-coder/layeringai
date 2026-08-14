import { describe, expect, it } from "vitest";
import { canonicalAccordId, isKnownAccord } from "../accordTaxonomy";
import { canonicalNoteId } from "../noteTaxonomy";

describe("noteTaxonomy", () => {
  it("normalizes bergamot aliases to the same canonical id", () => {
    const variants = ["Bergamot", "Calabrian bergamot", "Italian bergamot", "bergamot orange", "SICILIAN BERGAMOT"];
    const ids = new Set(variants.map(canonicalNoteId));
    expect(ids).toEqual(new Set(["bergamot"]));
  });

  it("normalizes lemon aliases", () => {
    expect(canonicalNoteId("Sicilian lemon")).toBe("lemon");
    expect(canonicalNoteId("Lemon")).toBe("lemon");
  });

  it("falls back to a slug for an unknown note instead of throwing or dropping data", () => {
    expect(canonicalNoteId("Some Brand New Synthetic Molecule")).toBe("some-brand-new-synthetic-molecule");
  });
});

describe("accordTaxonomy", () => {
  it("recognizes known accords case-insensitively", () => {
    expect(isKnownAccord("Woody")).toBe(true);
    expect(isKnownAccord("warm spicy")).toBe(true);
    expect(canonicalAccordId("Warm Spicy")).toBe("warm-spicy");
  });

  it("does not claim arbitrary text is a known accord", () => {
    expect(isKnownAccord("completely-made-up-accord")).toBe(false);
  });
});
