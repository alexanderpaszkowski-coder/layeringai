import SwiftUI
import SwiftData

@main
struct LayeringAIApp: App {
    @AppStorage("hasCompletedOnboarding") private var hasCompletedOnboarding = false
    @AppStorage("alwaysUseLightAppearance") private var alwaysUseLightAppearance = true

    var body: some Scene {
        WindowGroup {
            Group {
                if hasCompletedOnboarding {
                    RootTabView()
                } else {
                    OnboardingView {
                        withAnimation {
                            hasCompletedOnboarding = true
                        }
                    }
                }
            }
            .preferredColorScheme(alwaysUseLightAppearance ? .light : nil)
        }
        .modelContainer(for: OwnedFragrance.self)
    }
}
