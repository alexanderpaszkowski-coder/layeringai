import SwiftUI
import SwiftData
import LayeringCore

/// A grid of rounded square cards representing the fragrances the user
/// owns, with a matching "add" card to search or scan a new one in.
struct CollectionView: View {
    @Binding var isPresentingScan: Bool

    @Environment(\.modelContext) private var modelContext
    @Query(sort: \OwnedFragrance.dateAdded, order: .reverse) private var owned: [OwnedFragrance]
    @State private var isPresentingAddSheet = false

    private let database: FragranceRepository = LocalFragranceRepository.shared
    private let columns = [GridItem(.flexible(), spacing: 16), GridItem(.flexible(), spacing: 16)]

    private var ownedFragrances: [Fragrance] {
        owned.compactMap { database.fragrance(withId: $0.fragranceId) }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                if ownedFragrances.isEmpty {
                    emptyState
                } else {
                    LazyVGrid(columns: columns, spacing: 16) {
                        ForEach(ownedFragrances) { fragrance in
                            NavigationLink {
                                FragranceDetailView(fragrance: fragrance)
                            } label: {
                                collectionCard(for: fragrance)
                            }
                            .buttonStyle(.plain)
                        }
                        addCard
                    }
                    .padding(Theme.spacing)
                }
            }
            .background(Theme.background.ignoresSafeArea())
            .navigationTitle("My Collection")
            .sheet(isPresented: $isPresentingAddSheet) {
                AddFragranceView { fragrance in
                    add(fragrance)
                }
            }
        }
    }

    private var emptyState: some View {
        VStack(spacing: Theme.spacing) {
            RoundedCard {
                VStack(spacing: 14) {
                    Image(systemName: "square.stack")
                        .font(.system(size: 36, weight: .light))
                        .foregroundStyle(Theme.accent)
                    Text("No fragrances yet")
                        .font(.headline)
                        .foregroundStyle(Theme.textPrimary)
                    Text("Add what you own by searching or scanning a bottle.")
                        .font(.subheadline)
                        .foregroundStyle(Theme.textSecondary)
                        .multilineTextAlignment(.center)
                    HStack(spacing: 12) {
                        Button("Search") { isPresentingAddSheet = true }
                            .buttonStyle(.borderedProminent)
                            .tint(Theme.accent)
                        Button("Scan") { isPresentingScan = true }
                            .buttonStyle(.bordered)
                            .tint(Theme.accent)
                    }
                    .padding(.top, 4)
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 12)
            }
            .padding(Theme.spacing)
            Spacer()
        }
    }

    private func collectionCard(for fragrance: Fragrance) -> some View {
        RoundedCard(padding: 16) {
            VStack(alignment: .leading, spacing: 8) {
                Image(systemName: fragrance.family.symbolName)
                    .font(.system(size: 22, weight: .light))
                    .foregroundStyle(Theme.accent)
                Text(fragrance.name)
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(Theme.textPrimary)
                    .lineLimit(2)
                Text(fragrance.brand)
                    .font(.caption)
                    .foregroundStyle(Theme.textSecondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .aspectRatio(1, contentMode: .fit)
    }

    private var addCard: some View {
        Button {
            isPresentingAddSheet = true
        } label: {
            RoundedCard(padding: 16) {
                VStack(spacing: 8) {
                    Image(systemName: "plus")
                        .font(.system(size: 22, weight: .light))
                        .foregroundStyle(Theme.accent)
                    Text("Add")
                        .font(.caption.weight(.medium))
                        .foregroundStyle(Theme.textSecondary)
                }
                .frame(maxWidth: .infinity)
            }
            .aspectRatio(1, contentMode: .fit)
        }
        .buttonStyle(.plain)
    }

    private func add(_ fragrance: Fragrance) {
        guard !owned.contains(where: { $0.fragranceId == fragrance.id }) else { return }
        modelContext.insert(OwnedFragrance(fragranceId: fragrance.id))
    }
}
