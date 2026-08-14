import XCTest
@testable import LayeringCore

final class NoteTaxonomyTests: XCTestCase {
    func testBergamotAliasesNormalizeToTheSameCanonicalId() {
        let variants = ["Bergamot", "Calabrian bergamot", "Italian bergamot", "bergamot orange", "SICILIAN BERGAMOT"]
        let ids = Set(variants.map { NoteTaxonomy.canonicalId(for: $0) })

        XCTAssertEqual(ids, ["bergamot"], "All bergamot spellings/qualifiers should resolve to one canonical id.")
    }

    func testLemonAliasesNormalize() {
        XCTAssertEqual(NoteTaxonomy.canonicalId(for: "Sicilian lemon"), "lemon")
        XCTAssertEqual(NoteTaxonomy.canonicalId(for: "Lemon"), "lemon")
    }

    func testUnknownNoteFallsBackToASlugRatherThanCrashingOrDroppingData() {
        let id = NoteTaxonomy.canonicalId(for: "Some Brand New Synthetic Molecule")
        XCTAssertEqual(id, "some-brand-new-synthetic-molecule")
    }

    func testNoteReferencePreservesOriginalSourceTextAlongsideCanonicalId() {
        let reference = NoteReference(raw: "Calabrian bergamot")
        XCTAssertEqual(reference.raw, "Calabrian bergamot", "Original wording must be preserved for display.")
        XCTAssertEqual(reference.noteId, "bergamot")
    }

    func testAccordTaxonomyRecognizesKnownAccordsAndNormalizesCasing() {
        XCTAssertTrue(AccordTaxonomy.isKnown("Woody"))
        XCTAssertTrue(AccordTaxonomy.isKnown("warm spicy"))
        XCTAssertEqual(AccordTaxonomy.canonicalId(for: "Warm Spicy"), "warm-spicy")
    }

    func testAccordTaxonomyDoesNotClaimArbitraryTextIsKnown() {
        XCTAssertFalse(AccordTaxonomy.isKnown("completely-made-up-accord"))
    }
}
