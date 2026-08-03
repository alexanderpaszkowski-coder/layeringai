import SwiftUI

/// The single reusable building block behind almost every screen: a soft,
/// rounded-corner square with generous padding and a very light shadow.
struct RoundedCard<Content: View>: View {
    var padding: CGFloat = Theme.spacing
    @ViewBuilder var content: () -> Content

    var body: some View {
        content()
            .padding(padding)
            .background(
                RoundedRectangle(cornerRadius: Theme.cornerRadius, style: .continuous)
                    .fill(Theme.cardBackground)
                    .shadow(color: Color.black.opacity(0.05), radius: 16, x: 0, y: 8)
            )
    }
}
