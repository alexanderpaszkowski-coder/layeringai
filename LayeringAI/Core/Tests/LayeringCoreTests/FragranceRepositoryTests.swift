import XCTest
@testable import LayeringCore

final class FragranceRepositoryTests: XCTestCase {
    private let repository = LocalFragranceRepository.shared

    // MARK: - Catalog integrity

    func testCatalogHasNoDuplicateIds() {
        let ids = repository.allCanonical.map(\.id)
        XCTAssertEqual(Set(ids).count, ids.count, "Every canonical fragrance must have a unique id.")
    }

    func testCatalogContainsExpectedTotalAfterMigration() {
        // 90 legacy demo records + 2 newly added Sauvage variants.
        XCTAssertEqual(repository.allCanonical.count, 92)
    }

    func testSauvageVariantsAreSeparateRecordsNotCollapsed() {
        let edt = repository.canonicalFragrance(withId: "dior-sauvage-edt-2015")
        let edp = repository.canonicalFragrance(withId: "dior-sauvage-edp-2018")

        XCTAssertNotNil(edt)
        XCTAssertNotNil(edp)
        XCTAssertNotEqual(edt?.id, edp?.id)
        XCTAssertNotEqual(edt?.baseNotes.map(\.raw), edp?.baseNotes.map(\.raw))
    }

    // MARK: - Verification states

    func testNothingIsVerifiedExceptTheExplicitlyHandVerifiedFixtures() {
        let verifiedIds = Set(
            repository.allCanonical
                .filter { $0.verificationStatus == .verified }
                .map(\.id)
        )
        let expectedVerified: Set<String> = [
            "acqua-di-parma-colonia",
            "azzaro-pour-homme",
            "chanel-bleu-de-chanel-edt",
            "dior-sauvage-edt-2015",
            "dior-sauvage-edp-2018",
        ]
        XCTAssertEqual(verifiedIds, expectedVerified)
    }

    func testMigratedLegacyRecordsAreMarkedNeedsReviewNotVerified() {
        let legacyRecord = repository.canonicalFragrance(withId: "giorgio-armani-acqua-di-gio")
        XCTAssertEqual(legacyRecord?.verificationStatus, .needsReview)
    }

    // MARK: - Search / aliases

    func testSearchResolvesKnownAliasesToTheCanonicalRecord() {
        let byAlias = repository.searchCanonical("BDC")
        XCTAssertTrue(byAlias.contains { $0.id == "chanel-bleu-de-chanel-edt" })
    }

    func testSearchByPlainBrandAndNameStillWorks() {
        let results = repository.search("Bleu de Chanel")
        XCTAssertTrue(results.contains { $0.id == "chanel-bleu-de-chanel-edt" })
    }

    func testSearchIsNotConfusedByUnrelatedQuery() {
        let results = repository.searchCanonical("completely unrelated query text")
        XCTAssertTrue(results.isEmpty)
    }

    // MARK: - Legacy adapter

    func testLegacyAdapterUsesDisplayNameSoVariantsRenderDistinctly() {
        let edt = repository.fragrance(withId: "dior-sauvage-edt-2015")
        let edp = repository.fragrance(withId: "dior-sauvage-edp-2018")

        XCTAssertEqual(edt?.name, "Sauvage Eau de Toilette")
        XCTAssertEqual(edp?.name, "Sauvage Eau de Parfum")
        XCTAssertNotEqual(edt?.name, edp?.name)
    }

    func testLegacyAdapterMapsPrimaryFamilyAndHeartNotesToMidNotes() {
        let canonical = makeCanonicalFragrance(
            id: "adapter-test",
            family: [.amber, .woody],
            heartNotes: ["Jasmine"]
        )
        let legacy = LocalFragranceRepository.legacyFragrance(from: canonical)

        XCTAssertEqual(legacy.family, .amber)
        XCTAssertEqual(legacy.midNotes, ["Jasmine"])
    }

    // MARK: - Engine symmetry (regression after the adapter refactor)

    func testLayeringScoreIsSymmetric() {
        let engine = LayeringEngine()
        let a = repository.fragrance(withId: "dior-sauvage-edt-2015")!
        let b = repository.fragrance(withId: "chanel-bleu-de-chanel-edt")!

        XCTAssertEqual(engine.score(base: a, candidate: b).score, engine.score(base: b, candidate: a).score)
    }

    // MARK: - Swift/TypeScript scoring parity

    func testLayeringScoresMatchTheSharedParityFixtures() throws {
        let engine = LayeringEngine()
        let fixtures = try loadParityFixtures()
        XCTAssertFalse(fixtures.isEmpty)

        for fixture in fixtures {
            guard
                let base = repository.fragrance(withId: fixture.baseId),
                let candidate = repository.fragrance(withId: fixture.candidateId)
            else {
                XCTFail("Missing fixture fragrance \(fixture.baseId) or \(fixture.candidateId)")
                continue
            }
            let (score, rationale) = engine.score(base: base, candidate: candidate)
            XCTAssertEqual(
                score, fixture.expectedScore,
                "\(fixture.baseId) x \(fixture.candidateId) should match the shared TS/Swift parity fixture."
            )
            for expectedSubstring in fixture.rationaleContains {
                XCTAssertTrue(
                    rationale.lowercased().contains(expectedSubstring.lowercased()),
                    "Expected rationale '\(rationale)' to mention '\(expectedSubstring)'."
                )
            }
        }
    }
}
