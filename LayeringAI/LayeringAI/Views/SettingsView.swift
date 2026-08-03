import SwiftUI

/// About, appearance, and a roadmap card that makes the planned "Scent
/// Experts" feature visible as a clear next step.
struct SettingsView: View {
    @AppStorage("alwaysUseLightAppearance") private var alwaysUseLightAppearance = true

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: Theme.spacing) {
                    aboutCard
                    appearanceCard
                    roadmapCard
                    dataCard
                }
                .padding(Theme.spacing)
            }
            .background(Theme.background.ignoresSafeArea())
            .navigationTitle("Settings")
        }
    }

    private var aboutCard: some View {
        RoundedCard {
            VStack(alignment: .leading, spacing: 8) {
                Text("About")
                    .font(.headline)
                    .foregroundStyle(Theme.textPrimary)
                Text("LayeringAI suggests fragrance combinations that layer well together, based on scent family and shared notes.")
                    .font(.subheadline)
                    .foregroundStyle(Theme.textSecondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    private var appearanceCard: some View {
        RoundedCard {
            VStack(alignment: .leading, spacing: 10) {
                Text("Appearance")
                    .font(.headline)
                    .foregroundStyle(Theme.textPrimary)
                Toggle(isOn: $alwaysUseLightAppearance) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Always use light appearance")
                            .font(.subheadline.weight(.medium))
                            .foregroundStyle(Theme.textPrimary)
                        Text("Keep the soft, light look regardless of system settings.")
                            .font(.caption)
                            .foregroundStyle(Theme.textSecondary)
                    }
                }
                .tint(Theme.accent)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    private var roadmapCard: some View {
        RoundedCard {
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Text("Roadmap")
                        .font(.headline)
                        .foregroundStyle(Theme.textPrimary)
                    Spacer()
                    PillBadge(text: "Coming soon", systemImage: "sparkles")
                }
                Text("Scent experts will soon be able to review and approve specific layering combinations, shown right alongside each match.")
                    .font(.subheadline)
                    .foregroundStyle(Theme.textSecondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    private var dataCard: some View {
        RoundedCard {
            VStack(alignment: .leading, spacing: 8) {
                Text("Data")
                    .font(.headline)
                    .foregroundStyle(Theme.textPrimary)
                Text("Fragrance notes are a curated approximation meant for demonstration, not an official source from any fragrance house.")
                    .font(.subheadline)
                    .foregroundStyle(Theme.textSecondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}
