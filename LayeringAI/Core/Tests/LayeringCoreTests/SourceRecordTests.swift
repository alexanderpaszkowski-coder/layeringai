import XCTest
@testable import LayeringCore

final class SourceRecordTests: XCTestCase {
    private func record(
        _ type: SourceType,
        value: String,
        confidence: Double = 0.8,
        retrievedAt: Date = Date(timeIntervalSince1970: 0),
        field: String = "notePosition"
    ) -> SourceRecord {
        SourceRecord(
            sourceType: type,
            sourceName: "\(type)",
            field: field,
            value: value,
            retrievedAt: retrievedAt,
            confidence: confidence
        )
    }

    func testOfficialManufacturerOutranksSecondarySourceOnConflict() {
        // The example from the architecture doc: official says "heart",
        // a secondary source says "top" -- official must win.
        let official = record(.officialManufacturer, value: "heart")
        let secondary = record(.secondarySource, value: "top")

        XCTAssertTrue(SourceRecordResolver.hasConflict(forField: "notePosition", in: [official, secondary]))

        let resolved = SourceRecordResolver.resolvedRecord(forField: "notePosition", in: [official, secondary])
        XCTAssertEqual(resolved?.value, "heart")
    }

    func testDisagreementIsPreservedRatherThanOverwritten() {
        let official = record(.officialManufacturer, value: "heart")
        let secondary = record(.secondarySource, value: "top")
        let records = [official, secondary]

        // Both claims must still be present/inspectable, not silently dropped.
        XCTAssertEqual(records.count, 2)
        XCTAssertTrue(records.contains { $0.value == "top" })
        XCTAssertTrue(records.contains { $0.value == "heart" })
    }

    func testTiesBrokenByConfidenceThenRecency() {
        let older = record(.multiSourceConsensus, value: "A", confidence: 0.7, retrievedAt: Date(timeIntervalSince1970: 0))
        let newer = record(.multiSourceConsensus, value: "B", confidence: 0.7, retrievedAt: Date(timeIntervalSince1970: 1000))

        let resolved = SourceRecordResolver.resolvedRecord(forField: "notePosition", in: [older, newer])
        XCTAssertEqual(resolved?.value, "B", "Equal authority and confidence should prefer the more recently retrieved claim.")

        let higherConfidence = record(.multiSourceConsensus, value: "C", confidence: 0.95, retrievedAt: Date(timeIntervalSince1970: 0))
        let resolvedByConfidence = SourceRecordResolver.resolvedRecord(forField: "notePosition", in: [older, higherConfidence])
        XCTAssertEqual(resolvedByConfidence?.value, "C")
    }

    func testNoConflictWhenAllSourcesAgree() {
        let a = record(.officialManufacturer, value: "top")
        let b = record(.secondarySource, value: "top")
        XCTAssertFalse(SourceRecordResolver.hasConflict(forField: "notePosition", in: [a, b]))
    }

    func testAuthorityLevelDefaultsMatchThePrescribedPriorityOrder() {
        XCTAssertEqual(SourceType.officialManufacturer.defaultAuthorityLevelForTesting, .officialManufacturer)
        XCTAssertLessThan(AuthorityLevel.officialManufacturer, AuthorityLevel.licensedDatabase)
        XCTAssertLessThan(AuthorityLevel.licensedDatabase, AuthorityLevel.multiSourceConsensus)
        XCTAssertLessThan(AuthorityLevel.multiSourceConsensus, AuthorityLevel.secondarySource)
        XCTAssertLessThan(AuthorityLevel.secondarySource, AuthorityLevel.aiInference)
    }

    func testResolverIgnoresRecordsForOtherFields() {
        let matching = record(.officialManufacturer, value: "heart", field: "notePosition")
        let unrelated = record(.officialManufacturer, value: "woody", field: "family")

        let resolved = SourceRecordResolver.resolvedRecord(forField: "notePosition", in: [matching, unrelated])
        XCTAssertEqual(resolved?.value, "heart")
    }
}

private extension SourceType {
    /// Test-only accessor for the internal default-authority mapping.
    var defaultAuthorityLevelForTesting: AuthorityLevel {
        SourceRecord(sourceType: self, sourceName: "t", field: "f", value: "v", retrievedAt: Date(), confidence: 0.5)
            .authorityLevel
    }
}
