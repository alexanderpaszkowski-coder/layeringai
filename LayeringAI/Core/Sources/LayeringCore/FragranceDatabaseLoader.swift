import Foundation

/// Loads the bundled, curated fragrance dataset once and exposes simple lookups.
public final class FragranceDatabase {
    public static let shared = FragranceDatabase()

    public let all: [Fragrance]
    private let byId: [String: Fragrance]

    public init(fragrances: [Fragrance]? = nil) {
        let loaded = fragrances ?? Self.loadBundledFragrances()
        self.all = loaded.sorted { $0.displayTitle < $1.displayTitle }
        self.byId = Dictionary(uniqueKeysWithValues: loaded.map { ($0.id, $0) })
    }

    public func fragrance(withId id: String) -> Fragrance? {
        byId[id]
    }

    public func search(_ query: String) -> [Fragrance] {
        let trimmed = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return all }
        let lowered = trimmed.lowercased()
        return all.filter {
            $0.name.lowercased().contains(lowered) || $0.brand.lowercased().contains(lowered)
        }
    }

    public func fragrances(inFamily family: FragranceFamily) -> [Fragrance] {
        all.filter { $0.family == family }
    }

    private static func loadBundledFragrances() -> [Fragrance] {
        guard let url = Bundle.module.url(forResource: "fragrances", withExtension: "json") else {
            assertionFailure("Missing bundled fragrances.json resource.")
            return []
        }
        do {
            let data = try Data(contentsOf: url)
            return try JSONDecoder().decode([Fragrance].self, from: data)
        } catch {
            assertionFailure("Failed to decode fragrances.json: \(error)")
            return []
        }
    }
}
