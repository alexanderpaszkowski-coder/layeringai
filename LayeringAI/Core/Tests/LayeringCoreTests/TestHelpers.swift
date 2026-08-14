import Foundation
@testable import LayeringCore

/// Shared factory for building minimal `CanonicalFragrance` fixtures in
/// tests, with sensible defaults so each test only overrides what matters.
func makeCanonicalFragrance(
    id: String,
    brand: String = "Test Brand",
    name: String = "Test Fragrance",
    displayName: String? = nil,
    concentration: Concentration = .unspecified,
    releaseYear: Int? = nil,
    genderMarketing: GenderMarketing = .unspecified,
    family: [FragranceFamily] = [.woody],
    accords: [String] = [],
    perfumers: [String] = [],
    topNotes: [String] = [],
    heartNotes: [String] = [],
    baseNotes: [String] = [],
    status: CatalogStatus = .active,
    verificationStatus: VerificationStatus = .needsReview,
    confidence: Double = 0.5,
    aliases: [String] = [],
    sourceRecords: [SourceRecord] = []
) -> CanonicalFragrance {
    let fixedDate = Date(timeIntervalSince1970: 0)
    return CanonicalFragrance(
        id: id,
        brand: brand,
        name: name,
        displayName: displayName ?? name,
        concentration: concentration,
        releaseYear: releaseYear,
        genderMarketing: genderMarketing,
        family: family,
        accords: accords,
        perfumers: perfumers,
        topNotes: topNotes.map { NoteReference(raw: $0) },
        heartNotes: heartNotes.map { NoteReference(raw: $0) },
        baseNotes: baseNotes.map { NoteReference(raw: $0) },
        status: status,
        verificationStatus: verificationStatus,
        confidence: confidence,
        aliases: aliases,
        sourceRecords: sourceRecords,
        createdAt: fixedDate,
        updatedAt: fixedDate
    )
}

struct LayeringParityFixture: Codable {
    let baseId: String
    let candidateId: String
    let expectedScore: Int
    let rationaleContains: [String]
}

func loadParityFixtures() throws -> [LayeringParityFixture] {
    let url = Bundle.module.url(
        forResource: "layering-parity-fixtures",
        withExtension: "json",
        subdirectory: "Fixtures"
    ) ?? Bundle.module.url(forResource: "layering-parity-fixtures", withExtension: "json")
    guard let url else {
        throw NSError(domain: "TestHelpers", code: 1, userInfo: [NSLocalizedDescriptionKey: "Missing fixture"])
    }
    let data = try Data(contentsOf: url)
    return try JSONDecoder().decode([LayeringParityFixture].self, from: data)
}
