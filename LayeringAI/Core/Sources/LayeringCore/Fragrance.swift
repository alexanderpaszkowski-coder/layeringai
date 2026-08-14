import Foundation

/// Broad scent family used to drive the layering compatibility heuristics.
public enum FragranceFamily: String, Codable, CaseIterable, Sendable, Hashable {
    case citrus
    case aromatic
    case woody
    case amber
    case spicy
    case floral
    case gourmand
    case aquatic
    case green
    case musk

    /// Short, minimal display name used throughout the UI.
    public var displayName: String {
        switch self {
        case .citrus: return "Citrus"
        case .aromatic: return "Aromatic"
        case .woody: return "Woody"
        case .amber: return "Amber"
        case .spicy: return "Spicy"
        case .floral: return "Floral"
        case .gourmand: return "Gourmand"
        case .aquatic: return "Aquatic"
        case .green: return "Green"
        case .musk: return "Musk"
        }
    }

    /// SF Symbol used as a lightweight, monochrome visual marker for the family.
    public var symbolName: String {
        switch self {
        case .citrus: return "sun.max"
        case .aromatic: return "leaf"
        case .woody: return "tree"
        case .amber: return "flame"
        case .spicy: return "sparkles"
        case .floral: return "camera.macro"
        case .gourmand: return "cup.and.saucer"
        case .aquatic: return "drop"
        case .green: return "leaf.fill"
        case .musk: return "moon.stars"
        }
    }
}

/// A single fragrance entry from the curated, on-device database.
///
/// Note data is an approximate, curated summary compiled for demonstration
/// purposes, intended to power layering suggestions rather than to serve as
/// an authoritative record of any specific product's official composition.
public struct Fragrance: Codable, Identifiable, Hashable, Sendable {
    public let id: String
    public let name: String
    public let brand: String
    public let family: FragranceFamily
    public let topNotes: [String]
    public let midNotes: [String]
    public let baseNotes: [String]
    public let intensity: Int

    public init(
        id: String,
        name: String,
        brand: String,
        family: FragranceFamily,
        topNotes: [String],
        midNotes: [String],
        baseNotes: [String],
        intensity: Int
    ) {
        self.id = id
        self.name = name
        self.brand = brand
        self.family = family
        self.topNotes = topNotes
        self.midNotes = midNotes
        self.baseNotes = baseNotes
        self.intensity = intensity
    }

    /// Every note across the pyramid, lowercased, used for overlap scoring.
    public var allNotes: [String] {
        topNotes + midNotes + baseNotes
    }

    public var displayTitle: String {
        "\(brand) \(name)"
    }
}
