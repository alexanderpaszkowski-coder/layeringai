import SwiftUI
import LayeringCore

/// The rounded card shown after a capture: either a short list of
/// candidate matches, or an honest "no confident match" state with a
/// manual search fallback.
struct ScanResultView: View {
    let matches: [FragranceMatch]
    let onRetake: () -> Void
    let onSearchManually: () -> Void
    let onSelect: (Fragrance) -> Void

    private var hasConfidentMatch: Bool {
        (matches.first?.confidence ?? 0) >= FuzzyMatcher.confidentThreshold
    }

    var body: some View {
        RoundedCard {
            VStack(alignment: .leading, spacing: 16) {
                if hasConfidentMatch {
                    Text("Best match")
                        .font(.caption.weight(.medium))
                        .foregroundStyle(Theme.textSecondary)
                    VStack(spacing: 4) {
                        ForEach(matches.prefix(3)) { match in
                            Button {
                                onSelect(match.fragrance)
                            } label: {
                                matchRow(match)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                } else {
                    Text("No confident match")
                        .font(.headline)
                        .foregroundStyle(Theme.textPrimary)
                    Text("Try moving closer to the label, or search for it by name.")
                        .font(.subheadline)
                        .foregroundStyle(Theme.textSecondary)
                }

                HStack(spacing: 12) {
                    Button("Retake", action: onRetake)
                        .buttonStyle(.bordered)
                        .tint(Theme.accent)
                    Button("Search manually", action: onSearchManually)
                        .buttonStyle(.borderedProminent)
                        .tint(Theme.accent)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    private func matchRow(_ match: FragranceMatch) -> some View {
        HStack {
            VStack(alignment: .leading, spacing: 2) {
                Text(match.fragrance.name)
                    .font(.body.weight(.medium))
                    .foregroundStyle(Theme.textPrimary)
                Text(match.fragrance.brand)
                    .font(.caption)
                    .foregroundStyle(Theme.textSecondary)
            }
            Spacer()
            Image(systemName: "chevron.right")
                .foregroundStyle(Theme.textSecondary)
        }
        .padding(.vertical, 6)
    }
}
