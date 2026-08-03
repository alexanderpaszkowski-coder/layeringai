import SwiftUI

/// A minimal horizontal bar that visualizes a 0 to 100 layering
/// compatibility score.
struct CompatibilityBar: View {
    let score: Int

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text("Compatibility")
                    .font(.caption)
                    .foregroundStyle(Theme.textSecondary)
                Spacer()
                Text("\(score)%")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(Theme.textPrimary)
            }
            GeometryReader { proxy in
                ZStack(alignment: .leading) {
                    Capsule()
                        .fill(Theme.background)
                    Capsule()
                        .fill(Theme.accent)
                        .frame(width: proxy.size.width * CGFloat(min(max(score, 0), 100)) / 100)
                }
            }
            .frame(height: 8)
        }
    }
}
