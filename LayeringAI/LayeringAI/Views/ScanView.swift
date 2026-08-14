import SwiftUI
import LayeringCore

/// The camera capture flow: live preview inside a large rounded frame,
/// a single capture button, then an honest match result.
struct ScanView: View {
    @Environment(\.dismiss) private var dismiss
    @StateObject private var camera = CameraService()

    @State private var matches: [FragranceMatch] = []
    @State private var isProcessing = false
    @State private var showManualSearch = false
    @State private var didAttemptMatch = false
    @State private var path: [Fragrance] = []

    private let matcher = FuzzyMatcher()
    private let database: FragranceRepository = LocalFragranceRepository.shared

    var body: some View {
        NavigationStack(path: $path) {
            ZStack {
                CameraPreviewView(session: camera.session)
                    .ignoresSafeArea()

                VStack {
                    topBar
                    Spacer()
                    if didAttemptMatch {
                        ScanResultView(
                            matches: matches,
                            onRetake: retake,
                            onSearchManually: { showManualSearch = true },
                            onSelect: { fragrance in path.append(fragrance) }
                        )
                        .padding(Theme.spacing)
                    } else {
                        scanFrame
                        Spacer()
                        captureBar
                    }
                }
            }
            .background(Color.black)
            .navigationBarHidden(true)
            .navigationDestination(for: Fragrance.self) { fragrance in
                FragranceDetailView(fragrance: fragrance)
            }
            .task {
                camera.configure()
                camera.start()
            }
            .onDisappear { camera.stop() }
            .sheet(isPresented: $showManualSearch) {
                AddFragranceView { fragrance in
                    matches = [FragranceMatch(fragrance: fragrance, confidence: 1)]
                    didAttemptMatch = true
                }
            }
        }
    }

    private var topBar: some View {
        HStack {
            Button {
                dismiss()
            } label: {
                Image(systemName: "xmark")
                    .font(.headline)
                    .foregroundStyle(.white)
                    .padding(14)
                    .background(Color.black.opacity(0.35), in: Circle())
            }
            Spacer()
        }
        .padding(Theme.spacing)
    }

    private var scanFrame: some View {
        VStack(spacing: 16) {
            RoundedRectangle(cornerRadius: Theme.cornerRadius, style: .continuous)
                .strokeBorder(Color.white.opacity(0.85), lineWidth: 2)
                .frame(width: 260, height: 340)
            Text("Center the label")
                .font(.footnote.weight(.medium))
                .foregroundStyle(.white)
        }
    }

    private var captureBar: some View {
        HStack {
            Button("Search manually") {
                showManualSearch = true
            }
            .font(.subheadline.weight(.medium))
            .foregroundStyle(.white.opacity(0.85))
            .frame(width: 130, alignment: .leading)

            Spacer()

            Button(action: capture) {
                Circle()
                    .fill(Color.white)
                    .frame(width: 72, height: 72)
                    .overlay(
                        Circle()
                            .stroke(Color.white.opacity(0.4), lineWidth: 4)
                            .frame(width: 84, height: 84)
                    )
            }
            .disabled(isProcessing)

            Spacer()

            Color.clear.frame(width: 130)
        }
        .padding(.horizontal, Theme.spacing)
        .padding(.bottom, 40)
    }

    private func capture() {
        guard !isProcessing else { return }
        isProcessing = true
        Task {
            defer { isProcessing = false }
            do {
                let text = try await camera.capturePhoto()
                let found = matcher.bestMatches(for: text, in: database.all)
                matches = found
                didAttemptMatch = true
            } catch {
                matches = []
                didAttemptMatch = true
            }
        }
    }

    private func retake() {
        didAttemptMatch = false
        matches = []
    }
}
