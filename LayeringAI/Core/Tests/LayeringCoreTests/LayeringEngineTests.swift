import XCTest
@testable import LayeringCore

final class LayeringEngineTests: XCTestCase {
    private let engine = LayeringEngine()

    private func fragrance(
        id: String,
        family: FragranceFamily,
        base: [String] = [],
        mid: [String] = [],
        top: [String] = []
    ) -> Fragrance {
        Fragrance(
            id: id,
            name: id,
            brand: "Test",
            family: family,
            topNotes: top,
            midNotes: mid,
            baseNotes: base,
            intensity: 3
        )
    }

    func testSameFamilyOutscoresDeliberatelyClashingFamily() {
        let base = fragrance(id: "base", family: .woody)
        let complementary = fragrance(id: "complementary", family: .amber)

        let goodScore = engine.score(base: base, candidate: complementary).score
        let weakScore = engine.score(base: base, candidate: fragrance(id: "weak", family: .aquatic)).score

        XCTAssertGreaterThan(goodScore, weakScore)
        // Woody/amber is one of the strongest heuristic family pairs; sanity check the raw table.
        XCTAssertGreaterThanOrEqual(LayeringEngine.familyScore(.woody, .amber), 85)
        XCTAssertLessThanOrEqual(LayeringEngine.familyScore(.woody, .aquatic), 65)
    }

    func testSharedBaseNoteBoostsScoreAndRationale() {
        let base = fragrance(id: "base", family: .citrus, base: ["musk", "amber"])
        let sharesBase = fragrance(id: "shares", family: .citrus, base: ["musk", "cedar"])
        let noShared = fragrance(id: "none", family: .citrus, base: ["oud"])

        let sharedResult = engine.score(base: base, candidate: sharesBase)
        let noSharedResult = engine.score(base: base, candidate: noShared)

        XCTAssertGreaterThan(sharedResult.score, noSharedResult.score)
        XCTAssertTrue(sharedResult.rationale.lowercased().contains("musk"))
    }

    func testSuggestionsExcludeTheBaseFragranceAndAreSortedDescending() {
        let base = fragrance(id: "base", family: .woody)
        let candidates = [
            base,
            fragrance(id: "amber-one", family: .amber),
            fragrance(id: "aquatic-one", family: .aquatic),
            fragrance(id: "musk-one", family: .musk),
        ]

        let suggestions = engine.suggestions(for: base, from: candidates, limit: 10)

        XCTAssertFalse(suggestions.contains { $0.id == base.id })
        let scores = suggestions.map { $0.score }
        XCTAssertEqual(scores, scores.sorted(by: >))
    }

    func testSuggestionsRespectLimit() {
        let base = fragrance(id: "base", family: .woody)
        let candidates = (0..<20).map {
            fragrance(id: "candidate-\($0)", family: FragranceFamily.allCases[$0 % FragranceFamily.allCases.count])
        }

        let suggestions = engine.suggestions(for: base, from: candidates, limit: 3)

        XCTAssertEqual(suggestions.count, 3)
    }

    func testExpertApprovedSeedPairIsFlagged() {
        let database = LocalFragranceRepository.shared
        guard
            let eauSauvage = database.fragrance(withId: "dior-eau-sauvage"),
            let oudWood = database.fragrance(withId: "tom-ford-oud-wood")
        else {
            XCTFail("Expected seeded fragrances to exist in the bundled database.")
            return
        }

        let suggestions = engine.suggestions(for: eauSauvage, from: database.all, limit: database.all.count)
        let match = suggestions.first { $0.fragrance.id == oudWood.id }

        XCTAssertNotNil(match)
        XCTAssertTrue(match?.expertApproved ?? false)
    }

    func testAllFamilyPairsProduceAValidScore() {
        let families = FragranceFamily.allCases
        for a in families {
            for b in families {
                let baseFragrance = fragrance(id: "a", family: a)
                let candidate = fragrance(id: "b", family: b)
                let (score, rationale) = engine.score(base: baseFragrance, candidate: candidate)
                XCTAssertTrue((0...100).contains(score), "Score out of range for \(a)-\(b): \(score)")
                XCTAssertFalse(rationale.isEmpty)
                XCTAssertFalse(rationale.contains("—"), "Rationale should never contain an em dash: \(rationale)")
            }
        }
    }
}
