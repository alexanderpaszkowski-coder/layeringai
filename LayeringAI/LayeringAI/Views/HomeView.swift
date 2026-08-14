import SwiftUI
import SwiftData
import LayeringCore

/// The dashboard: a short greeting followed by three big, rounded action
/// cards. Kept intentionally sparse.
struct HomeView: View {
    @Binding var isPresentingScan: Bool
    @Query(sort: \OwnedFragrance.dateAdded, order: .reverse) private var owned: [OwnedFragrance]

    private let database: FragranceRepository = LocalFragranceRepository.shared
    private let engine = LayeringEngine()

    private var ownedFragrances: [Fragrance] {
        owned.compactMap { database.fragrance(withId: $0.fragranceId) }
    }

    private var todaysPairing: (base: Fragrance, suggestion: LayeringSuggestion)? {
        guard let base = ownedFragrances.first else { return nil }
        guard let suggestion = engine.suggestions(for: base, from: database.all, limit: 1).first else { return nil }
        return (base, suggestion)
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: Theme.spacing) {
                    header

                    Button {
                        isPresentingScan = true
                    } label: {
                        actionCard(
                            icon: "camera.viewfinder",
                            title: "Scan a fragrance",
                            subtitle: "Point your camera at a bottle or label."
                        )
                    }
                    .buttonStyle(.plain)

                    NavigationLink {
                        CollectionView(isPresentingScan: $isPresentingScan)
                    } label: {
                        actionCard(
                            icon: "square.stack",
                            title: "My collection",
                            subtitle: collectionSubtitle
                        )
                    }
                    .buttonStyle(.plain)

                    pairingCard
                }
                .padding(Theme.spacing)
            }
            .background(Theme.background.ignoresSafeArea())
            .navigationBarHidden(true)
        }
    }

    private var collectionSubtitle: String {
        owned.isEmpty ? "Nothing saved yet." : "\(owned.count) fragrance\(owned.count == 1 ? "" : "s") saved."
    }

    private var header: some View {
        HStack {
            VStack(alignment: .leading, spacing: 4) {
                Text("LayeringAI")
                    .font(.largeTitle.weight(.semibold))
                    .foregroundStyle(Theme.textPrimary)
                Text("Find your next layer.")
                    .font(.subheadline)
                    .foregroundStyle(Theme.textSecondary)
            }
            Spacer()
        }
        .padding(.top, 8)
    }

    private func actionCard(icon: String, title: String, subtitle: String) -> some View {
        RoundedCard {
            HStack(spacing: 16) {
                Image(systemName: icon)
                    .font(.system(size: 26, weight: .light))
                    .foregroundStyle(Theme.accent)
                    .frame(width: 40)
                VStack(alignment: .leading, spacing: 4) {
                    Text(title)
                        .font(.headline)
                        .foregroundStyle(Theme.textPrimary)
                    Text(subtitle)
                        .font(.subheadline)
                        .foregroundStyle(Theme.textSecondary)
                }
                Spacer()
                Image(systemName: "chevron.right")
                    .foregroundStyle(Theme.textSecondary)
            }
        }
    }

    @ViewBuilder
    private var pairingCard: some View {
        if let pairing = todaysPairing {
            NavigationLink {
                FragranceDetailView(fragrance: pairing.base)
            } label: {
                RoundedCard {
                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Text("Today's pairing")
                                .font(.headline)
                                .foregroundStyle(Theme.textPrimary)
                            Spacer()
                            if pairing.suggestion.expertApproved {
                                PillBadge(text: "Expert approved", systemImage: "checkmark.seal")
                            }
                        }
                        Text("\(pairing.base.displayTitle) with \(pairing.suggestion.fragrance.displayTitle)")
                            .font(.subheadline.weight(.medium))
                            .foregroundStyle(Theme.textPrimary)
                        Text(pairing.suggestion.rationale)
                            .font(.footnote)
                            .foregroundStyle(Theme.textSecondary)
                        CompatibilityBar(score: pairing.suggestion.score)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            .buttonStyle(.plain)
        } else {
            RoundedCard {
                VStack(alignment: .leading, spacing: 8) {
                    Text("Today's pairing")
                        .font(.headline)
                        .foregroundStyle(Theme.textPrimary)
                    Text("Add a fragrance to your collection to see a suggestion here.")
                        .font(.subheadline)
                        .foregroundStyle(Theme.textSecondary)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
    }
}
