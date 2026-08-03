import SwiftUI

/// A single, small design system that keeps the app's look extremely
/// consistent: soft rounded squares, generous spacing, and one restrained
/// accent color.
enum Theme {
    static let cornerRadius: CGFloat = 28
    static let smallCornerRadius: CGFloat = 18
    static let spacing: CGFloat = 20

    static let background = Color(red: 0.98, green: 0.97, blue: 0.95)
    static let cardBackground = Color.white
    static let accent = Color(red: 0.72, green: 0.53, blue: 0.29)
    static let textPrimary = Color(red: 0.11, green: 0.11, blue: 0.12)
    static let textSecondary = Color(red: 0.48, green: 0.47, blue: 0.45)
}
