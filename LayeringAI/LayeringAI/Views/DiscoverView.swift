import SwiftUI
import LayeringCore

/// Browse the full curated database, with a search field and simple
/// family filter chips.
struct DiscoverView: View {
    @State private var query = ""
    @State private var selectedFamily: FragranceFamily?

    private let database: FragranceRepository = LocalFragranceRepository.shared
    private let columns = [GridItem(.flexible(), spacing: 16), GridItem(.flexible(), spacing: 16)]

    private var results: [Fragrance] {
        let base = database.search(query)
        guard let selectedFamily else { return base }
        return base.filter { $0.family == selectedFamily }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: Theme.spacing) {
                    familyFilters
                    LazyVGrid(columns: columns, spacing: 16) {
                        ForEach(results) { fragrance in
                            NavigationLink {
                                FragranceDetailView(fragrance: fragrance)
                            } label: {
                                card(for: fragrance)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
                .padding(Theme.spacing)
            }
            .background(Theme.background.ignoresSafeArea())
            .navigationTitle("Discover")
            .searchable(text: $query, prompt: "Search fragrances")
        }
    }

    private var familyFilters: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 10) {
                filterChip(title: "All", isSelected: selectedFamily == nil) {
                    selectedFamily = nil
                }
                ForEach(FragranceFamily.allCases, id: \.self) { family in
                    filterChip(title: family.displayName, isSelected: selectedFamily == family) {
                        selectedFamily = family
                    }
                }
            }
            .padding(.vertical, 2)
        }
    }

    private func filterChip(title: String, isSelected: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.subheadline.weight(.medium))
                .padding(.horizontal, 14)
                .padding(.vertical, 8)
                .background(isSelected ? Theme.accent : Theme.cardBackground)
                .foregroundStyle(isSelected ? Color.white : Theme.textPrimary)
                .clipShape(Capsule())
        }
        .buttonStyle(.plain)
    }

    private func card(for fragrance: Fragrance) -> some View {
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
}
