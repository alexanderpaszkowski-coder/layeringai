import SwiftUI

/// The app's root navigation: a minimal four tab layout, with Scan launched
/// as a full screen cover rather than living in the tab bar itself.
struct RootTabView: View {
    @State private var isPresentingScan = false

    var body: some View {
        TabView {
            HomeView(isPresentingScan: $isPresentingScan)
                .tabItem { Label("Home", systemImage: "square.grid.2x2") }

            CollectionView(isPresentingScan: $isPresentingScan)
                .tabItem { Label("Collection", systemImage: "square.stack") }

            DiscoverView()
                .tabItem { Label("Discover", systemImage: "safari") }

            SettingsView()
                .tabItem { Label("Settings", systemImage: "gearshape") }
        }
        .tint(Theme.accent)
        .fullScreenCover(isPresented: $isPresentingScan) {
            ScanView()
        }
    }
}
