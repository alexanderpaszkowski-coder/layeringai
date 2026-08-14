import Foundation

/// Read access to the fragrance catalog.
///
/// Views/features should depend on this protocol rather than reaching into
/// a bundled JSON file or a concrete loader directly, so the data source can
/// evolve (bundled seed catalog today; bundled + remote canonical catalog +
/// local cache later) without call sites changing.
///
/// This phase ships one conformer, `LocalFragranceRepository` (bundled seed
/// catalog only). A future `RemoteFragranceCatalogClient` protocol plus a
/// composite repository that tries local/cache first, then remote, then
/// falls back to `FragranceEnrichmentService` discovery, is the planned
/// extension point for that later phase — deliberately not built yet since
/// it needs a real backend decision (see architecture notes in the repo
/// root README) this phase does not make.
public protocol FragranceRepository {
    /// All canonical fragrance records currently available, sorted for
    /// stable display order.
    var allCanonical: [CanonicalFragrance] { get }

    func canonicalFragrance(withId id: String) -> CanonicalFragrance?

    /// Matches by display name, brand, plain name, or alias (case-insensitive,
    /// substring match). Returns the full catalog for an empty/blank query.
    func searchCanonical(_ query: String) -> [CanonicalFragrance]

    // MARK: Legacy-compatible surface
    //
    // These return the existing `Fragrance` type so `LayeringEngine`,
    // `FuzzyMatcher`, and today's views keep working unchanged while the
    // canonical model becomes the real source of truth underneath. Phase 5
    // (upgrading the layering engine) is expected to consume
    // `CanonicalFragrance` directly and retire this surface.

    var all: [Fragrance] { get }
    func fragrance(withId id: String) -> Fragrance?
    func search(_ query: String) -> [Fragrance]
    func fragrances(inFamily family: FragranceFamily) -> [Fragrance]
}

/// Loads the bundled canonical catalog (`catalog.json`) once and serves both
/// the canonical-level API and a legacy-compatible `Fragrance` view over it.
public final class LocalFragranceRepository: FragranceRepository {
    public static let shared = LocalFragranceRepository()

    public let allCanonical: [CanonicalFragrance]
    public let all: [Fragrance]

    private let byId: [String: CanonicalFragrance]

    public init(canonicalFragrances: [CanonicalFragrance]? = nil) {
        let loaded = canonicalFragrances ?? Self.loadBundledCatalog()
        let sorted = loaded.sorted { $0.displayName < $1.displayName }
        self.allCanonical = sorted
        self.byId = Dictionary(uniqueKeysWithValues: sorted.map { ($0.id, $0) })
        self.all = sorted.map(Self.legacyFragrance(from:))
    }

    public func canonicalFragrance(withId id: String) -> CanonicalFragrance? {
        byId[id]
    }

    public func searchCanonical(_ query: String) -> [CanonicalFragrance] {
        let trimmed = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return allCanonical }
        let lowered = trimmed.lowercased()
        return allCanonical.filter { fragrance in
            fragrance.searchableNames.contains { $0.lowercased().contains(lowered) }
        }
    }

    public func fragrance(withId id: String) -> Fragrance? {
        byId[id].map(Self.legacyFragrance(from:))
    }

    public func search(_ query: String) -> [Fragrance] {
        searchCanonical(query).map(Self.legacyFragrance(from:))
    }

    public func fragrances(inFamily family: FragranceFamily) -> [Fragrance] {
        all.filter { $0.family == family }
    }

    /// Adapts a canonical record to the legacy `Fragrance` shape the current
    /// engine/UI understand. `displayName` becomes `Fragrance.name` so
    /// distinct variants (e.g. "Sauvage Eau de Toilette" vs "Sauvage Eau de
    /// Parfum") render as distinct entries without any UI changes.
    /// `intensity` has no canonical equivalent (it was unused demo data) and
    /// is set to a neutral constant purely to satisfy the legacy struct;
    /// Phase 5's engine upgrade is expected to drop this shim entirely.
    public static func legacyFragrance(from canonical: CanonicalFragrance) -> Fragrance {
        Fragrance(
            id: canonical.id,
            name: canonical.displayName,
            brand: canonical.brand,
            family: canonical.primaryFamily,
            topNotes: canonical.topNotes.map(\.raw),
            midNotes: canonical.heartNotes.map(\.raw),
            baseNotes: canonical.baseNotes.map(\.raw),
            intensity: 3
        )
    }

    private static func loadBundledCatalog() -> [CanonicalFragrance] {
        guard let url = Bundle.module.url(forResource: "catalog", withExtension: "json") else {
            assertionFailure("Missing bundled catalog.json resource.")
            return []
        }
        do {
            let data = try Data(contentsOf: url)
            let decoder = JSONDecoder()
            decoder.dateDecodingStrategy = .iso8601
            return try decoder.decode([CanonicalFragrance].self, from: data)
        } catch {
            assertionFailure("Failed to decode catalog.json: \(error)")
            return []
        }
    }
}
