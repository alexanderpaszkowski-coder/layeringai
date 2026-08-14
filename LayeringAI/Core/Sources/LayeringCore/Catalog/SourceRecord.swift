import Foundation

/// Where a `SourceRecord`'s asserted value came from.
///
/// This is descriptive metadata. The actual priority used to resolve
/// conflicting sources lives in `AuthorityLevel`, which a given source type
/// maps to by default but which can be overridden per record if warranted.
public enum SourceType: String, Codable, CaseIterable, Sendable, Hashable {
    /// The fragrance house or manufacturer's own published material.
    case officialManufacturer
    /// A high-quality, permitted third-party fragrance database or licensed API.
    case licensedDatabase
    /// Multiple independent secondary sources agreeing on the same value.
    case multiSourceConsensus
    /// A single secondary source (retailer copy, press material, etc.).
    case secondarySource
    /// A value inferred/normalized by AI from other source text, not invented.
    case aiInference
    /// A manually curated/imported dataset (e.g. this app's original seed data).
    case manualImport

    public init(from decoder: Decoder) throws {
        let raw = try decoder.singleValueContainer().decode(String.self)
        self = SourceType(rawValue: raw) ?? .aiInference
    }

    /// Default authority when a `SourceRecord` doesn't explicitly override it.
    var defaultAuthorityLevel: AuthorityLevel {
        switch self {
        case .officialManufacturer: return .officialManufacturer
        case .licensedDatabase: return .licensedDatabase
        case .multiSourceConsensus: return .multiSourceConsensus
        case .secondarySource, .manualImport: return .secondarySource
        case .aiInference: return .aiInference
        }
    }
}

/// Source priority used to resolve disagreements between records for the
/// same field. Lower raw value wins. This is intentionally a plain,
/// configurable ranking rather than something baked into scoring logic, so
/// it can be retuned without touching resolution code.
public enum AuthorityLevel: Int, Codable, CaseIterable, Sendable, Hashable, Comparable {
    case officialManufacturer = 1
    case licensedDatabase = 2
    case multiSourceConsensus = 3
    case secondarySource = 4
    case aiInference = 5

    public static func < (lhs: AuthorityLevel, rhs: AuthorityLevel) -> Bool {
        lhs.rawValue < rhs.rawValue
    }
}

/// A single provenance entry: one source's claim about the value of one
/// field on one fragrance. Facts are never silently overwritten — every
/// claim collected for a field is preserved here, and `SourceRecordResolver`
/// picks a winner deterministically by authority, so disagreements stay
/// inspectable rather than disappearing.
public struct SourceRecord: Codable, Hashable, Sendable {
    public var sourceType: SourceType
    public var sourceName: String
    public var sourceURL: String?
    /// The `CanonicalFragrance` field this claim is about (e.g. "topNotes", "family").
    public var field: String
    /// The asserted value, serialized as a plain string for storage/comparison.
    public var value: String
    public var retrievedAt: Date
    public var authorityLevel: AuthorityLevel
    public var confidence: Double

    public init(
        sourceType: SourceType,
        sourceName: String,
        sourceURL: String? = nil,
        field: String,
        value: String,
        retrievedAt: Date,
        authorityLevel: AuthorityLevel? = nil,
        confidence: Double
    ) {
        self.sourceType = sourceType
        self.sourceName = sourceName
        self.sourceURL = sourceURL
        self.field = field
        self.value = value
        self.retrievedAt = retrievedAt
        self.authorityLevel = authorityLevel ?? sourceType.defaultAuthorityLevel
        self.confidence = confidence
    }

    private enum CodingKeys: String, CodingKey {
        case sourceType, sourceName, sourceURL, field, value, retrievedAt, authorityLevel, confidence
    }

    /// `authorityLevel` is optional on decode (falls back to the source
    /// type's default) so an ingestion pipeline that only knows the source
    /// type doesn't need to compute it separately.
    public init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        let sourceType = try container.decode(SourceType.self, forKey: .sourceType)
        self.sourceType = sourceType
        self.sourceName = try container.decode(String.self, forKey: .sourceName)
        self.sourceURL = try container.decodeIfPresent(String.self, forKey: .sourceURL)
        self.field = try container.decode(String.self, forKey: .field)
        self.value = try container.decode(String.self, forKey: .value)
        self.retrievedAt = try container.decode(Date.self, forKey: .retrievedAt)
        self.authorityLevel = try container.decodeIfPresent(AuthorityLevel.self, forKey: .authorityLevel)
            ?? sourceType.defaultAuthorityLevel
        self.confidence = try container.decode(Double.self, forKey: .confidence)
    }
}

/// Resolves which `SourceRecord` should win when several disagree about the
/// same field, using the configured `AuthorityLevel` priority order (ties
/// broken by higher confidence, then most recently retrieved).
public enum SourceRecordResolver {
    public static func resolvedRecord(forField field: String, in records: [SourceRecord]) -> SourceRecord? {
        records
            .filter { $0.field == field }
            .sorted { lhs, rhs in
                if lhs.authorityLevel != rhs.authorityLevel {
                    return lhs.authorityLevel < rhs.authorityLevel
                }
                if lhs.confidence != rhs.confidence {
                    return lhs.confidence > rhs.confidence
                }
                return lhs.retrievedAt > rhs.retrievedAt
            }
            .first
    }

    /// Whether two or more sources disagree about the value of `field`.
    public static func hasConflict(forField field: String, in records: [SourceRecord]) -> Bool {
        let values = Set(records.filter { $0.field == field }.map(\.value))
        return values.count > 1
    }
}
