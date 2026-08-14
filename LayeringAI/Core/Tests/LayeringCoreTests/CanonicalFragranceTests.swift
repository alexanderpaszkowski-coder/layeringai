import XCTest
@testable import LayeringCore

final class CanonicalFragranceTests: XCTestCase {
    func testVariantsWithDifferentConcentrationsAreDistinctRecords() {
        let edt = makeCanonicalFragrance(
            id: "dior-sauvage-edt-2015",
            brand: "Dior",
            name: "Sauvage",
            displayName: "Sauvage Eau de Toilette",
            concentration: .eauDeToilette,
            baseNotes: ["Ambroxan", "Cedar"]
        )
        let edp = makeCanonicalFragrance(
            id: "dior-sauvage-edp-2018",
            brand: "Dior",
            name: "Sauvage",
            displayName: "Sauvage Eau de Parfum",
            concentration: .eauDeParfum,
            baseNotes: ["Ambroxan", "Vanilla"]
        )

        XCTAssertNotEqual(edt.id, edp.id)
        XCTAssertNotEqual(edt.displayName, edp.displayName)
        XCTAssertEqual(edt.name, edp.name, "Same product line name, different variant records.")
        XCTAssertNotEqual(edt.baseNotes, edp.baseNotes)
    }

    func testPrimaryFamilyFallsBackWhenFamilyListIsEmpty() {
        let fragrance = makeCanonicalFragrance(id: "no-family", family: [])
        XCTAssertEqual(fragrance.primaryFamily, .woody)
    }

    func testPrimaryFamilyIsMostDominantListedFamily() {
        let fragrance = makeCanonicalFragrance(id: "multi-family", family: [.amber, .aromatic])
        XCTAssertEqual(fragrance.primaryFamily, .amber)
    }

    func testSearchableNamesIncludeAliasesAndBrandName() {
        let fragrance = makeCanonicalFragrance(
            id: "chanel-bleu-de-chanel-edt",
            brand: "Chanel",
            name: "Bleu de Chanel",
            displayName: "Bleu de Chanel EDT",
            aliases: ["Bleu De Chanel", "BDC"]
        )

        XCTAssertTrue(fragrance.searchableNames.contains("BDC"))
        XCTAssertTrue(fragrance.searchableNames.contains("Chanel Bleu de Chanel"))
        XCTAssertTrue(fragrance.searchableNames.contains("Bleu de Chanel EDT"))
    }

    // MARK: - Malformed / incomplete data

    func testUnknownConcentrationDecodesToUnspecifiedInsteadOfThrowing() throws {
        let data = "\"future-concentration-type\"".data(using: .utf8)!
        let decoded = try JSONDecoder().decode(Concentration.self, from: data)
        XCTAssertEqual(decoded, .unspecified)
    }

    func testUnknownVerificationStatusNeverDecodesAsVerified() throws {
        let data = "\"some-new-status-a-future-record-might-use\"".data(using: .utf8)!
        let decoded = try JSONDecoder().decode(VerificationStatus.self, from: data)
        XCTAssertEqual(decoded, .needsReview, "Unknown verification values must never fall back to verified.")
    }

    func testUnknownGenderMarketingAndCatalogStatusDecodeSafely() throws {
        let gender = try JSONDecoder().decode(GenderMarketing.self, from: "\"nonbinary-future-value\"".data(using: .utf8)!)
        XCTAssertEqual(gender, .unspecified)

        let status = try JSONDecoder().decode(CatalogStatus.self, from: "\"vintage-only\"".data(using: .utf8)!)
        XCTAssertEqual(status, .unknown)
    }

    func testUnknownSourceTypeDecodesToAiInference() throws {
        let decoded = try JSONDecoder().decode(SourceType.self, from: "\"some-new-source\"".data(using: .utf8)!)
        XCTAssertEqual(decoded, .aiInference)
    }

    func testFullCanonicalFragranceDecodesFromJSONEvenWithOneUnknownEnumValue() throws {
        let json = """
        {
          "id": "test-decode-resilience",
          "brand": "Test",
          "name": "Resilience",
          "displayName": "Resilience",
          "concentration": "a-future-concentration",
          "releaseYear": 2030,
          "genderMarketing": "unisex",
          "family": ["woody"],
          "accords": [],
          "perfumers": [],
          "topNotes": [{"raw": "Bergamot", "noteId": "bergamot"}],
          "heartNotes": [],
          "baseNotes": [],
          "status": "active",
          "verificationStatus": "needsReview",
          "confidence": 0.5,
          "aliases": [],
          "imageURL": null,
          "sourceRecords": [],
          "createdAt": "2026-08-14T00:00:00Z",
          "updatedAt": "2026-08-14T00:00:00Z"
        }
        """
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        let fragrance = try decoder.decode(CanonicalFragrance.self, from: json.data(using: .utf8)!)

        XCTAssertEqual(fragrance.concentration, .unspecified)
        XCTAssertEqual(fragrance.id, "test-decode-resilience")
    }
}
