/**
 * A single, small design system that keeps the app's look extremely
 * consistent: soft rounded squares, generous spacing, and one restrained
 * accent color. Mirrors the native SwiftUI app's Theme.
 */
export const theme = {
  cornerRadius: 28,
  smallCornerRadius: 18,
  spacing: 20,

  background: "#FAF7F2",
  cardBackground: "#FFFFFF",
  accent: "#B7874B",
  textPrimary: "#1C1C1F",
  textSecondary: "#7A7873",
} as const;
