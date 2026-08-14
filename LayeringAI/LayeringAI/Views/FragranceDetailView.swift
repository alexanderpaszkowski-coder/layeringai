import SwiftUI
import SwiftData
import LayeringCore

/// Notes, family, and a horizontally scrollable row of the best layering
/// matches for a single fragrance.
struct FragranceDetailView: View {
    let fragrance: Fragrance

    @Environment(\.modelContext) private var modelContext
    @Query private var owned: [OwnedFragrance]

    private let database: FragranceRepository = LocalFragranceRepository.shared
    private let engine = LayeringEngine()

    private var isOwned: Bool {
        owned.contains { $0.fragranceId == fragrance.id }
    }

    private var suggestions: [LayeringSuggestion] {
        engine.suggestions(for: fragrance, from: database.all, limit: 6)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Theme.spacing) {
                header
                notesCard
                layeringSection
            }
            .padding(Theme.spacing)
        }
        .background(Theme.background.ignoresSafeArea())
        .navigationTitle(fragrance.name)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .navigationBarTrailing) {
                Button(action: toggleOwned) {
                    Image(systemName: isOwned ? "checkmark.circle.fill" : "plus.circle")
                }
                .tint(Theme.accent)
            }
        }
    }

    private var header: some View {
        RoundedCard {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Image(systemName: fragrance.family.symbolName)
                        .font(.system(size: 30, weight: .light))
                        .foregroundStyle(Theme.accent)
                    Spacer()
                    PillBadge(text: fragrance.family.displayName)
                }
                Text(fragrance.name)
                    .font(.title2.weight(.semibold))
                    .foregroundStyle(Theme.textPrimary)
                Text(fragrance.brand)
                    .font(.subheadline)
                    .foregroundStyle(Theme.textSecondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    private var notesCard: some View {
        RoundedCard {
            VStack(alignment: .leading, spacing: 14) {
                Text("Notes")
                    .font(.headline)
                    .foregroundStyle(Theme.textPrimary)
                notesRow(title: "Top", notes: fragrance.topNotes)
                notesRow(title: "Mid", notes: fragrance.midNotes)
                notesRow(title: "Base", notes: fragrance.baseNotes)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    private func notesRow(title: String, notes: [String]) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title)
                .font(.caption.weight(.medium))
                .foregroundStyle(Theme.textSecondary)
            Text(notes.map { $0.capitalized }.joined(separator: ", "))
                .font(.subheadline)
                .foregroundStyle(Theme.textPrimary)
        }
    }

    private var layeringSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Best layering matches")
                .font(.headline)
                .foregroundStyle(Theme.textPrimary)
                .padding(.horizontal, 4)

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 16) {
                    ForEach(suggestions) { suggestion in
                        NavigationLink {
                            FragranceDetailView(fragrance: suggestion.fragrance)
                        } label: {
                            suggestionCard(suggestion)
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(.horizontal, 4)
                .padding(.vertical, 2)
            }
        }
    }

    private func suggestionCard(_ suggestion: LayeringSuggestion) -> some View {
        RoundedCard(padding: 16) {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Image(systemName: suggestion.fragrance.family.symbolName)
                        .foregroundStyle(Theme.accent)
                    Spacer()
                    if suggestion.expertApproved {
                        PillBadge(text: "Expert", systemImage: "checkmark.seal")
                    }
                }
                Text(suggestion.fragrance.name)
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(Theme.textPrimary)
                    .lineLimit(2)
                Text(suggestion.fragrance.brand)
                    .font(.caption)
                    .foregroundStyle(Theme.textSecondary)
                CompatibilityBar(score: suggestion.score)
                Text(suggestion.rationale)
                    .font(.caption)
                    .foregroundStyle(Theme.textSecondary)
                    .lineLimit(2)
            }
        }
        .frame(width: 220)
    }

    private func toggleOwned() {
        if let existing = owned.first(where: { $0.fragranceId == fragrance.id }) {
            modelContext.delete(existing)
        } else {
            modelContext.insert(OwnedFragrance(fragranceId: fragrance.id))
        }
    }
}
