import Foundation

/// A ranked layering recommendation for a given base fragrance.
public struct LayeringSuggestion: Identifiable, Hashable, Sendable {
    public let fragrance: Fragrance
    public let score: Int
    public let rationale: String
    public let expertApproved: Bool

    public var id: String { fragrance.id }

    public init(fragrance: Fragrance, score: Int, rationale: String, expertApproved: Bool) {
        self.fragrance = fragrance
        self.score = score
        self.rationale = rationale
        self.expertApproved = expertApproved
    }
}

/// Rule-based engine that scores how well two fragrances layer together.
///
/// The engine blends a hand-authored family compatibility heuristic with
/// shared-note overlap, and adds a small number of seeded "expert approved"
/// pairs as a placeholder for a future feature where real scent experts
/// review and approve specific combinations.
public struct LayeringEngine {
    public init() {}

    /// Returns the top layering matches for `base`, drawn from `candidates`,
    /// sorted by descending compatibility score.
    public func suggestions(
        for base: Fragrance,
        from candidates: [Fragrance],
        limit: Int = 5
    ) -> [LayeringSuggestion] {
        candidates
            .filter { $0.id != base.id }
            .map { candidate in
                let (score, rationale) = score(base: base, candidate: candidate)
                return LayeringSuggestion(
                    fragrance: candidate,
                    score: score,
                    rationale: rationale,
                    expertApproved: Self.isExpertApproved(base.id, candidate.id)
                )
            }
            .sorted { $0.score > $1.score }
            .prefix(limit)
            .map { $0 }
    }

    /// The raw compatibility score (0 to 100) and a short, plain-language
    /// rationale for why two fragrances layer well (or don't).
    public func score(base: Fragrance, candidate: Fragrance) -> (score: Int, rationale: String) {
        let family = Self.familyScore(base.family, candidate.family)
        let overlap = Self.noteOverlapScore(base, candidate)
        let blended = Int((Double(family) * 0.65 + Double(overlap) * 0.35).rounded())
        let rationale = Self.rationale(base: base, candidate: candidate, familyScore: family)
        return (min(max(blended, 0), 100), rationale)
    }

    // MARK: - Family compatibility

    /// Unique, unordered family pair scores (0 to 100), based on common
    /// fragrance layering guidance (e.g. bright top notes over grounded
    /// bases, shared warm bases blending cleanly).
    private static let familyPairs: [(FragranceFamily, FragranceFamily, Int)] = [
        (.amber, .amber, 75), (.amber, .aquatic, 45), (.amber, .aromatic, 78),
        (.amber, .citrus, 60), (.amber, .floral, 65), (.amber, .gourmand, 85),
        (.amber, .green, 55), (.amber, .musk, 90), (.amber, .spicy, 88),
        (.amber, .woody, 90),
        (.aquatic, .aquatic, 65), (.aquatic, .aromatic, 70), (.aquatic, .citrus, 75),
        (.aquatic, .floral, 68), (.aquatic, .gourmand, 38), (.aquatic, .green, 80),
        (.aquatic, .musk, 60), (.aquatic, .spicy, 40), (.aquatic, .woody, 62),
        (.aromatic, .aromatic, 65), (.aromatic, .citrus, 80), (.aromatic, .floral, 60),
        (.aromatic, .gourmand, 58), (.aromatic, .green, 80), (.aromatic, .musk, 72),
        (.aromatic, .spicy, 82), (.aromatic, .woody, 88),
        (.citrus, .citrus, 70), (.citrus, .floral, 65), (.citrus, .gourmand, 50),
        (.citrus, .green, 78), (.citrus, .musk, 60), (.citrus, .spicy, 55),
        (.citrus, .woody, 85),
        (.floral, .floral, 68), (.floral, .gourmand, 62), (.floral, .green, 82),
        (.floral, .musk, 78), (.floral, .spicy, 60), (.floral, .woody, 68),
        (.gourmand, .gourmand, 70), (.gourmand, .green, 50), (.gourmand, .musk, 80),
        (.gourmand, .spicy, 82), (.gourmand, .woody, 80),
        (.green, .green, 62), (.green, .musk, 68), (.green, .spicy, 58),
        (.green, .woody, 75),
        (.musk, .musk, 72), (.musk, .spicy, 78), (.musk, .woody, 88),
        (.spicy, .spicy, 65), (.spicy, .woody, 85),
        (.woody, .woody, 70),
    ]

    private static let familyScoreLookup: [FragranceFamily: [FragranceFamily: Int]] = {
        var table: [FragranceFamily: [FragranceFamily: Int]] = [:]
        for (a, b, score) in familyPairs {
            table[a, default: [:]][b] = score
            table[b, default: [:]][a] = score
        }
        return table
    }()

    static func familyScore(_ a: FragranceFamily, _ b: FragranceFamily) -> Int {
        familyScoreLookup[a]?[b] ?? 50
    }

    // MARK: - Note overlap

    static func noteOverlapScore(_ a: Fragrance, _ b: Fragrance) -> Int {
        let setA = Set(a.allNotes.map { $0.lowercased() })
        let setB = Set(b.allNotes.map { $0.lowercased() })
        guard !setA.isEmpty, !setB.isEmpty else { return 0 }
        let intersection = setA.intersection(setB).count
        let union = setA.union(setB).count
        guard union > 0 else { return 0 }
        return Int((Double(intersection) / Double(union) * 100).rounded())
    }

    // MARK: - Rationale copy

    private static let familyPairRationale: [String: String] = [
        pairKey(.citrus, .woody): "Bright citrus opens into a grounded, woody base.",
        pairKey(.citrus, .aromatic): "Fresh citrus and aromatic herbs feel effortless together.",
        pairKey(.citrus, .green): "Two fresh, crisp profiles that layer without competing.",
        pairKey(.aromatic, .woody): "Herbal aromatics settle nicely into warm woods.",
        pairKey(.aromatic, .spicy): "Aromatic herbs and gentle spice build natural depth.",
        pairKey(.woody, .amber): "Classic pairing. Woods and amber share a warm, resinous core.",
        pairKey(.woody, .musk): "Soft musk rounds out a woody base for a close, skin-like feel.",
        pairKey(.woody, .spicy): "Spice adds lift to a grounded woody foundation.",
        pairKey(.amber, .spicy): "Warm amber and spice combine into a rich, cozy accord.",
        pairKey(.amber, .gourmand): "Amber's warmth and gourmand sweetness blend seamlessly.",
        pairKey(.amber, .musk): "Amber and musk share a soft, skin-warm base.",
        pairKey(.spicy, .gourmand): "Spice brings edge to a sweeter gourmand base.",
        pairKey(.floral, .green): "Floral notes feel natural against a crisp green backdrop.",
        pairKey(.floral, .musk): "Musk gives florals a soft, lingering finish.",
        pairKey(.gourmand, .musk): "Sweetness and musk blend into a warm, soft signature.",
        pairKey(.aquatic, .green): "Both are light and crisp, layering cleanly with no clash.",
        pairKey(.aquatic, .citrus): "Two fresh profiles that stay light and easy to wear.",
    ]

    private static func pairKey(_ a: FragranceFamily, _ b: FragranceFamily) -> String {
        [a.rawValue, b.rawValue].sorted().joined(separator: "-")
    }

    private static func rationale(base: Fragrance, candidate: Fragrance, familyScore: Int) -> String {
        let sharedBase = Set(base.baseNotes.map { $0.lowercased() })
            .intersection(candidate.baseNotes.map { $0.lowercased() })
        if let note = sharedBase.first {
            return "Shares a warm \(note) base note."
        }

        let sharedAny = Set(base.allNotes.map { $0.lowercased() })
            .intersection(candidate.allNotes.map { $0.lowercased() })
        if let note = sharedAny.first {
            return "Both feature \(note)."
        }

        if let phrase = familyPairRationale[pairKey(base.family, candidate.family)] {
            return phrase
        }

        if familyScore >= 70 {
            return "\(base.family.displayName) and \(candidate.family.displayName) layer well together."
        } else if familyScore >= 50 {
            return "A gentle contrast between \(base.family.displayName.lowercased()) and \(candidate.family.displayName.lowercased())."
        } else {
            return "An unconventional pairing. Try a light hand with one of the two."
        }
    }

    // MARK: - Expert approved (placeholder for a future feature)

    /// Seeded demo pairs flagged as reviewed and approved by a scent expert.
    /// This is a placeholder for a future feature where real experts curate
    /// and approve specific fragrance combinations.
    private static let expertApprovedPairs: Set<Set<String>> = [
        Set(["dior-eau-sauvage", "tom-ford-oud-wood"]),
        Set(["viktor-and-rolf-spicebomb", "tom-ford-tobacco-vanille"]),
        Set(["le-labo-santal-33", "narciso-rodriguez-for-him"]),
    ]

    static func isExpertApproved(_ idA: String, _ idB: String) -> Bool {
        expertApprovedPairs.contains(Set([idA, idB]))
    }
}
