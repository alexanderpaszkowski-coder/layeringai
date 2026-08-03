import SwiftUI

/// A quiet, two page introduction. Minimal copy, one rounded card per idea,
/// and a single call to action.
struct OnboardingView: View {
    let onFinished: () -> Void

    @State private var page = 0

    private struct Page {
        let icon: String
        let title: String
        let message: String
    }

    private let pages: [Page] = [
        Page(
            icon: "square.on.square",
            title: "Layer with confidence",
            message: "Scan what you own, or a bottle at the store, and see what pairs well."
        ),
        Page(
            icon: "sparkles",
            title: "Simple, honest suggestions",
            message: "Every match comes with a short reason, not just a score."
        ),
    ]

    var body: some View {
        VStack(spacing: Theme.spacing) {
            Spacer()

            TabView(selection: $page) {
                ForEach(pages.indices, id: \.self) { index in
                    pageCard(pages[index])
                        .padding(.horizontal, Theme.spacing)
                        .tag(index)
                }
            }
            .tabViewStyle(.page(indexDisplayMode: .always))
            .frame(height: 360)

            Spacer()

            Button(action: advance) {
                HStack {
                    Spacer()
                    Text(page == pages.count - 1 ? "Get started" : "Next")
                        .font(.headline.weight(.semibold))
                        .foregroundStyle(.white)
                    Spacer()
                }
                .padding(.vertical, 18)
                .background(
                    RoundedRectangle(cornerRadius: Theme.cornerRadius, style: .continuous)
                        .fill(Theme.accent)
                )
            }
            .buttonStyle(.plain)
            .padding(.horizontal, Theme.spacing)
            .padding(.bottom, Theme.spacing)
        }
        .background(Theme.background.ignoresSafeArea())
    }

    private func pageCard(_ page: Page) -> some View {
        RoundedCard {
            VStack(spacing: 16) {
                Image(systemName: page.icon)
                    .font(.system(size: 44, weight: .light))
                    .foregroundStyle(Theme.accent)
                Text(page.title)
                    .font(.title2.weight(.semibold))
                    .foregroundStyle(Theme.textPrimary)
                    .multilineTextAlignment(.center)
                Text(page.message)
                    .font(.body)
                    .foregroundStyle(Theme.textSecondary)
                    .multilineTextAlignment(.center)
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 24)
        }
    }

    private func advance() {
        if page < pages.count - 1 {
            withAnimation { page += 1 }
        } else {
            onFinished()
        }
    }
}
