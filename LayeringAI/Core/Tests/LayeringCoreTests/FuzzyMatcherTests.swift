import XCTest
@testable import LayeringCore

final class FuzzyMatcherTests: XCTestCase {
    private let matcher = FuzzyMatcher()

    private var sampleFragrances: [Fragrance] {
        [
            Fragrance(
                id: "dior-eau-sauvage",
                name: "Eau Sauvage",
                brand: "Dior",
                family: .citrus,
                topNotes: ["bergamot"],
                midNotes: ["jasmine"],
                baseNotes: ["vetiver"],
                intensity: 3
            ),
            Fragrance(
                id: "chanel-bleu-de-chanel-edt",
                name: "Bleu de Chanel EDT",
                brand: "Chanel",
                family: .citrus,
                topNotes: ["grapefruit"],
                midNotes: ["ginger"],
                baseNotes: ["cedar"],
                intensity: 3
            ),
        ]
    }

    func testExactNameMatchesWithHighConfidence() {
        let matches = matcher.bestMatches(for: "Dior Eau Sauvage", in: sampleFragrances)

        XCTAssertEqual(matches.first?.fragrance.id, "dior-eau-sauvage")
        XCTAssertGreaterThanOrEqual(matches.first?.confidence ?? 0, FuzzyMatcher.confidentThreshold)
    }

    func testNoisyOcrTextStillFindsTheClosestMatch() {
        // Simulates typical OCR noise: dropped/garbled characters, extra whitespace.
        let noisyText = "D1OR  EAU SAUVACE  eau de toilette"

        let matches = matcher.bestMatches(for: noisyText, in: sampleFragrances)

        XCTAssertEqual(matches.first?.fragrance.id, "dior-eau-sauvage")
    }

    func testUnrelatedTextProducesLowConfidence() {
        let matches = matcher.bestMatches(for: "xyz completely unrelated words", in: sampleFragrances)

        XCTAssertTrue((matches.first?.confidence ?? 1) < FuzzyMatcher.confidentThreshold)
    }

    func testEmptyQueryReturnsNoMatches() {
        let matches = matcher.bestMatches(for: "   ", in: sampleFragrances)

        XCTAssertTrue(matches.isEmpty)
    }

    func testLevenshteinDistanceOfIdenticalStringsIsZero() {
        XCTAssertEqual(FuzzyMatcher.levenshteinDistance("sauvage", "sauvage"), 0)
    }

    func testLevenshteinDistanceCountsSingleEdit() {
        XCTAssertEqual(FuzzyMatcher.levenshteinDistance("sauvage", "sauvace"), 1)
    }
}
