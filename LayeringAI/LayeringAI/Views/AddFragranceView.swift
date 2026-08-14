import SwiftUI
import LayeringCore

/// A minimal search sheet used both to add a fragrance to the owned
/// collection and as the manual fallback from the scan flow.
struct AddFragranceView: View {
    let onSelect: (Fragrance) -> Void

    @Environment(\.dismiss) private var dismiss
    @State private var query = ""

    private let database: FragranceRepository = LocalFragranceRepository.shared

    private var results: [Fragrance] {
        database.search(query)
    }

    var body: some View {
        NavigationStack {
            List(results) { fragrance in
                Button {
                    onSelect(fragrance)
                    dismiss()
                } label: {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(fragrance.name)
                            .font(.body.weight(.medium))
                            .foregroundStyle(Theme.textPrimary)
                        Text(fragrance.brand)
                            .font(.caption)
                            .foregroundStyle(Theme.textSecondary)
                    }
                }
            }
            .listStyle(.plain)
            .searchable(text: $query, prompt: "Search fragrances")
            .navigationTitle("Add fragrance")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { dismiss() }
                }
            }
        }
    }
}
