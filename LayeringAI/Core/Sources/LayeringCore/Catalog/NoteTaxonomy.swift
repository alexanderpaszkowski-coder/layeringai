import Foundation

/// Normalizes free-form fragrance note text (as written by a source) to a
/// canonical note id, so e.g. "Calabrian bergamot", "Italian bergamot", and
/// "bergamot orange" all resolve to the same `"bergamot"` id for matching,
/// while the original text is still preserved for display (see `NoteReference`).
public enum NoteTaxonomy {
    /// Canonical id for a raw, human-written note. Falls back to a slugified
    /// version of the input for notes not yet in the seed taxonomy, so
    /// ingesting an unfamiliar note never throws or drops data.
    public static func canonicalId(for rawNote: String) -> String {
        let normalized = normalize(rawNote)
        guard !normalized.isEmpty else { return normalized }
        if let mapped = aliasMap[normalized] {
            return mapped
        }
        return slugify(normalized)
    }

    /// All aliases known for a canonical note id, including the id itself.
    public static func aliases(for canonicalId: String) -> [String] {
        aliasMap.filter { $0.value == canonicalId }.map(\.key)
    }

    static func normalize(_ text: String) -> String {
        text.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
    }

    static func slugify(_ text: String) -> String {
        let mapped = text.unicodeScalars.map { scalar -> Character in
            (CharacterSet.alphanumerics.contains(scalar) || scalar == " ") ? Character(scalar) : "-"
        }
        let collapsed = String(mapped)
            .split(separator: " ")
            .filter { !$0.isEmpty }
            .joined(separator: "-")
        return collapsed
    }

    /// Lazily built lowercase-alias -> canonical-id lookup, loaded from the
    /// bundled seed taxonomy. Falls back to an empty map (pure slugify
    /// behavior) if the resource is missing, rather than crashing.
    static let aliasMap: [String: String] = {
        guard
            let url = Bundle.module.url(forResource: "notes-taxonomy", withExtension: "json"),
            let data = try? Data(contentsOf: url),
            let entries = try? JSONDecoder().decode([NoteTaxonomyEntry].self, from: data)
        else {
            return [:]
        }
        var map: [String: String] = [:]
        for entry in entries {
            map[normalize(entry.canonicalId)] = entry.canonicalId
            for alias in entry.aliases {
                map[normalize(alias)] = entry.canonicalId
            }
        }
        return map
    }()
}

struct NoteTaxonomyEntry: Codable {
    let canonicalId: String
    let aliases: [String]
}

/// A fragrance note as recorded by a source, alongside its resolved
/// canonical id. Keeping both lets the UI show natural source text (e.g.
/// "Sicilian lemon") while matching/scoring logic can operate on the
/// canonical id (e.g. "lemon") instead of arbitrary strings.
public struct NoteReference: Codable, Hashable, Sendable {
    public let raw: String
    public let noteId: String

    public init(raw: String, noteId: String) {
        self.raw = raw
        self.noteId = noteId
    }

    /// Convenience initializer that resolves `noteId` from `raw` via the
    /// shared `NoteTaxonomy`.
    public init(raw: String) {
        self.raw = raw
        self.noteId = NoteTaxonomy.canonicalId(for: raw)
    }
}

/// A small, curated taxonomy of fragrance *accords* (blended impressions
/// like "woody" or "fresh spicy"), kept intentionally distinct from raw
/// *notes* (individual ingredients like "bergamot" or "sandalwood") per the
/// architecture's notes/accords separation.
public enum AccordTaxonomy {
    public static let knownAccords: Set<String> = [
        "citrus", "aromatic", "woody", "amber", "spicy", "fresh-spicy", "warm-spicy",
        "floral", "gourmand", "aquatic", "green", "musk", "musky", "fresh",
        "sweet", "powdery", "leather", "smoky",
    ]

    public static func canonicalId(for rawAccord: String) -> String {
        rawAccord
            .trimmingCharacters(in: .whitespacesAndNewlines)
            .lowercased()
            .replacingOccurrences(of: " ", with: "-")
    }

    public static func isKnown(_ accord: String) -> Bool {
        knownAccords.contains(canonicalId(for: accord))
    }
}
