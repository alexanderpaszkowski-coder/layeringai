import Foundation

/// A candidate fragrance match produced from noisy OCR text, with a
/// confidence score from 0 to 1.
public struct FragranceMatch: Identifiable, Hashable, Sendable {
    public let fragrance: Fragrance
    public let confidence: Double

    public var id: String { fragrance.id }

    public init(fragrance: Fragrance, confidence: Double) {
        self.fragrance = fragrance
        self.confidence = confidence
    }
}

/// Matches noisy, real-world OCR text (read off a fragrance label) against
/// the local fragrance database using token overlap and edit distance.
///
/// This intentionally does not attempt true image-based product
/// recognition. It reads whatever text Vision's OCR can extract from a
/// photographed label and finds the closest name/brand match on device.
public struct FuzzyMatcher {
    public init() {}

    /// A confidence threshold below which a match is considered too weak to
    /// present as a confident result, and the caller should fall back to
    /// manual search instead.
    public static let confidentThreshold = 0.45

    public func bestMatches(
        for rawText: String,
        in fragrances: [Fragrance],
        limit: Int = 3
    ) -> [FragranceMatch] {
        let queryTokens = Self.tokens(from: rawText)
        guard !queryTokens.isEmpty else { return [] }
        let normalizedQuery = queryTokens.joined(separator: " ")

        return fragrances
            .map { fragrance -> FragranceMatch in
                let confidence = Self.confidence(
                    queryTokens: queryTokens,
                    normalizedQuery: normalizedQuery,
                    fragrance: fragrance
                )
                return FragranceMatch(fragrance: fragrance, confidence: confidence)
            }
            .sorted { $0.confidence > $1.confidence }
            .prefix(limit)
            .map { $0 }
    }

    // MARK: - Scoring

    private static func confidence(
        queryTokens: [String],
        normalizedQuery: String,
        fragrance: Fragrance
    ) -> Double {
        let candidateTokens = tokens(from: fragrance.displayTitle)
        let candidateNormalized = candidateTokens.joined(separator: " ")

        let overlap = tokenOverlapScore(queryTokens, candidateTokens)
        let distance = normalizedEditDistanceScore(normalizedQuery, candidateNormalized)

        return min(max(overlap * 0.6 + distance * 0.4, 0), 1)
    }

    private static func tokenOverlapScore(_ a: [String], _ b: [String]) -> Double {
        let setA = Set(a)
        let setB = Set(b)
        guard !setA.isEmpty, !setB.isEmpty else { return 0 }
        let intersection = setA.intersection(setB).count
        let union = setA.union(setB).count
        guard union > 0 else { return 0 }
        return Double(intersection) / Double(union)
    }

    private static func normalizedEditDistanceScore(_ a: String, _ b: String) -> Double {
        guard !a.isEmpty, !b.isEmpty else { return 0 }
        let distance = levenshteinDistance(a, b)
        let maxLength = max(a.count, b.count)
        guard maxLength > 0 else { return 0 }
        return 1.0 - (Double(distance) / Double(maxLength))
    }

    // MARK: - Text normalization

    static func tokens(from text: String) -> [String] {
        let lowered = text.lowercased()
        let allowed = CharacterSet.alphanumerics.union(.whitespaces)
        let cleaned = String(lowered.unicodeScalars.map { allowed.contains($0) ? Character($0) : " " })
        return cleaned
            .split(separator: " ")
            .map(String.init)
            .filter { $0.count > 1 }
    }

    // MARK: - Levenshtein distance

    static func levenshteinDistance(_ a: String, _ b: String) -> Int {
        let aChars = Array(a)
        let bChars = Array(b)
        if aChars.isEmpty { return bChars.count }
        if bChars.isEmpty { return aChars.count }

        var previousRow = Array(0...bChars.count)
        var currentRow = [Int](repeating: 0, count: bChars.count + 1)

        for i in 1...aChars.count {
            currentRow[0] = i
            for j in 1...bChars.count {
                if aChars[i - 1] == bChars[j - 1] {
                    currentRow[j] = previousRow[j - 1]
                } else {
                    currentRow[j] = min(
                        previousRow[j] + 1,
                        currentRow[j - 1] + 1,
                        previousRow[j - 1] + 1
                    )
                }
            }
            previousRow = currentRow
        }

        return previousRow[bChars.count]
    }
}
