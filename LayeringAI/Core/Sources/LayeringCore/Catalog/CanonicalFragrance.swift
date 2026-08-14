import Foundation

/// A single fragrance **variant** in the canonical catalog.
///
/// This is the source of truth for fragrance *facts*. It intentionally does
/// not know anything about layering compatibility — that is derived by
/// `LayeringEngine` from this data, never stored here (see the module docs
/// in `LayeringEngine.swift`).
///
/// Fragrance variants (different concentrations, flankers, or reissues of
/// the same product line) are always separate records with distinct ids —
/// e.g. `dior-sauvage-edt-2015` and `dior-sauvage-edp-2018` are two records,
/// never one collapsed "Sauvage" entry.
public struct CanonicalFragrance: Codable, Identifiable, Hashable, Sendable {
    /// Stable, deterministic identifier. For new records this should follow
    /// `brand-name-concentration-year` (e.g. `dior-sauvage-edt-2015`).
    ///
    /// Important: this id is also the persistence key user collections
    /// reference (SwiftData `OwnedFragrance.fragranceId`, the Expo store's
    /// `ownedFragranceIds`), so ids for already-shipped records must never
    /// change once assigned. Renaming/merging a record later should be done
    /// via `aliases`, not by changing `id`.
    public let id: String
    public let brand: String
    /// The product line name, without concentration (e.g. "Sauvage").
    public let name: String
    /// The full display name shown in the UI (e.g. "Sauvage Eau de Toilette").
    public let displayName: String
    public let concentration: Concentration
    public let releaseYear: Int?
    public let genderMarketing: GenderMarketing
    /// Ordered scent families, most dominant first. Reuses `FragranceFamily`
    /// (already shared with the legacy scoring model) rather than a second
    /// parallel taxonomy.
    public let family: [FragranceFamily]
    /// Canonical accord ids (see `AccordTaxonomy`), kept distinct from notes.
    public let accords: [String]
    public let perfumers: [String]
    public let topNotes: [NoteReference]
    public let heartNotes: [NoteReference]
    public let baseNotes: [NoteReference]
    /// Market lifecycle (active/discontinued/...), independent of data trust.
    public let status: CatalogStatus
    /// Data trust level. Never set to `.verified` automatically.
    public let verificationStatus: VerificationStatus
    /// Coarse 0...1 confidence rollup for display/sorting. The authoritative,
    /// inspectable detail lives in `sourceRecords` (which can carry per-field
    /// confidence); this is a convenience summary, not the source of truth.
    public let confidence: Double
    /// Alternate names/spellings that should resolve to this record without
    /// changing its canonical identity (e.g. "BDC", "Bleu De Chanel EDP").
    public let aliases: [String]
    public let imageURL: String?
    /// Provenance for the facts above. See `SourceRecord`/`SourceRecordResolver`.
    public let sourceRecords: [SourceRecord]
    public let createdAt: Date
    public let updatedAt: Date

    public init(
        id: String,
        brand: String,
        name: String,
        displayName: String,
        concentration: Concentration,
        releaseYear: Int?,
        genderMarketing: GenderMarketing,
        family: [FragranceFamily],
        accords: [String] = [],
        perfumers: [String] = [],
        topNotes: [NoteReference],
        heartNotes: [NoteReference],
        baseNotes: [NoteReference],
        status: CatalogStatus = .active,
        verificationStatus: VerificationStatus = .needsReview,
        confidence: Double,
        aliases: [String] = [],
        imageURL: String? = nil,
        sourceRecords: [SourceRecord] = [],
        createdAt: Date,
        updatedAt: Date
    ) {
        self.id = id
        self.brand = brand
        self.name = name
        self.displayName = displayName
        self.concentration = concentration
        self.releaseYear = releaseYear
        self.genderMarketing = genderMarketing
        self.family = family
        self.accords = accords
        self.perfumers = perfumers
        self.topNotes = topNotes
        self.heartNotes = heartNotes
        self.baseNotes = baseNotes
        self.status = status
        self.verificationStatus = verificationStatus
        self.confidence = confidence
        self.aliases = aliases
        self.imageURL = imageURL
        self.sourceRecords = sourceRecords
        self.createdAt = createdAt
        self.updatedAt = updatedAt
    }

    public var allNoteReferences: [NoteReference] {
        topNotes + heartNotes + baseNotes
    }

    /// The most dominant scent family, used wherever a single family value
    /// is needed (e.g. the legacy `Fragrance` adapter). Falls back to
    /// `.woody` — the most common neutral default in this catalog — for the
    /// (invalid) case of a record with no family at all.
    public var primaryFamily: FragranceFamily {
        family.first ?? .woody
    }

    /// Names this record should be found under: its display name, plain
    /// "brand name", and any registered aliases.
    public var searchableNames: [String] {
        [displayName, "\(brand) \(name)", name] + aliases
    }
}
