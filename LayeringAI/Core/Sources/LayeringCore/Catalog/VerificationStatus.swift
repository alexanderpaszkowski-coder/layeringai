import Foundation

/// How much a `CanonicalFragrance` record can be trusted.
///
/// Nothing in the local migration or discovery pipeline is allowed to assign
/// `.verified` on its own — it is reserved for records backed by an
/// authoritative first-party source or sufficiently strong corroborated data,
/// reviewed and set explicitly when the record is authored.
public enum VerificationStatus: String, Codable, CaseIterable, Sendable, Hashable {
    /// Authoritative manufacturer data, or sufficiently strong corroborated data.
    case verified

    /// Multiple reliable sources agree but no authoritative first-party source
    /// was available.
    case highConfidence

    /// Automatically created from a scan/research process but not trusted
    /// enough to become canonical yet.
    case discovered

    /// Conflicting or incomplete information.
    case needsReview

    /// Decodes unrecognized raw values as `.needsReview` rather than throwing,
    /// so a future value this build doesn't know about never gets silently
    /// treated as trustworthy.
    public init(from decoder: Decoder) throws {
        let raw = try decoder.singleValueContainer().decode(String.self)
        self = VerificationStatus(rawValue: raw) ?? .needsReview
    }
}

/// Lifecycle status of a fragrance in the market, independent of how much we
/// trust its data (see `VerificationStatus`).
public enum CatalogStatus: String, Codable, CaseIterable, Sendable, Hashable {
    case active
    case discontinued
    case limitedEdition
    case reformulated
    case unknown

    public init(from decoder: Decoder) throws {
        let raw = try decoder.singleValueContainer().decode(String.self)
        self = CatalogStatus(rawValue: raw) ?? .unknown
    }
}

/// How a fragrance's concentration is marketed. Kept forward-compatible: an
/// unrecognized raw value (e.g. one introduced by a future remote catalog
/// record) decodes to `.unspecified` instead of failing the whole catalog load.
public enum Concentration: String, Codable, CaseIterable, Sendable, Hashable {
    case extraitDeParfum
    case parfum
    case eauDeParfum
    case eauDeToilette
    case eauDeCologne
    case elixir
    case unspecified

    public var abbreviation: String {
        switch self {
        case .extraitDeParfum: return "Extrait"
        case .parfum: return "Parfum"
        case .eauDeParfum: return "EDP"
        case .eauDeToilette: return "EDT"
        case .eauDeCologne: return "EDC"
        case .elixir: return "Elixir"
        case .unspecified: return ""
        }
    }

    public var displayName: String {
        switch self {
        case .extraitDeParfum: return "Extrait de Parfum"
        case .parfum: return "Parfum"
        case .eauDeParfum: return "Eau de Parfum"
        case .eauDeToilette: return "Eau de Toilette"
        case .eauDeCologne: return "Eau de Cologne"
        case .elixir: return "Elixir"
        case .unspecified: return "Unspecified"
        }
    }

    public init(from decoder: Decoder) throws {
        let raw = try decoder.singleValueContainer().decode(String.self)
        self = Concentration(rawValue: raw) ?? .unspecified
    }
}

/// The marketed gender segment for a fragrance. This describes marketing
/// classification only, not who can or should wear a fragrance.
public enum GenderMarketing: String, Codable, CaseIterable, Sendable, Hashable {
    case masculine
    case feminine
    case unisex
    case unspecified

    public init(from decoder: Decoder) throws {
        let raw = try decoder.singleValueContainer().decode(String.self)
        self = GenderMarketing(rawValue: raw) ?? .unspecified
    }
}
