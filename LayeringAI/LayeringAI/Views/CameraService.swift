import AVFoundation
import Vision
import UIKit

enum CameraServiceError: Error {
    case cameraUnavailable
    case noImageData
}

/// Owns the capture session and turns a captured photo into recognized
/// label text using the Vision framework.
///
/// This does not attempt true image-based product recognition. It reads
/// whatever text is visible on the label and hands it off to `FuzzyMatcher`
/// to find the closest match in the local database.
@MainActor
final class CameraService: NSObject, ObservableObject {
    @Published var isCapturing = false
    @Published var errorMessage: String?

    let session = AVCaptureSession()
    private let photoOutput = AVCapturePhotoOutput()
    private var continuation: CheckedContinuation<String, Error>?

    func configure() {
        guard session.inputs.isEmpty else { return }

        session.beginConfiguration()
        session.sessionPreset = .photo

        guard
            let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
            let input = try? AVCaptureDeviceInput(device: device),
            session.canAddInput(input)
        else {
            errorMessage = "Camera unavailable."
            session.commitConfiguration()
            return
        }

        session.addInput(input)
        if session.canAddOutput(photoOutput) {
            session.addOutput(photoOutput)
        }
        session.commitConfiguration()
    }

    func start() {
        guard !session.isRunning else { return }
        Task.detached(priority: .userInitiated) { [session] in
            session.startRunning()
        }
    }

    func stop() {
        guard session.isRunning else { return }
        Task.detached(priority: .userInitiated) { [session] in
            session.stopRunning()
        }
    }

    func capturePhoto() async throws -> String {
        try await withCheckedThrowingContinuation { continuation in
            self.continuation = continuation
            self.isCapturing = true
            let settings = AVCapturePhotoSettings()
            photoOutput.capturePhoto(with: settings, delegate: self)
        }
    }
}

extension CameraService: AVCapturePhotoOutputDelegate {
    nonisolated func photoOutput(
        _ output: AVCapturePhotoOutput,
        didFinishProcessingPhoto photo: AVCapturePhoto,
        error: Error?
    ) {
        Task { @MainActor in
            defer { isCapturing = false }

            if let error {
                continuation?.resume(throwing: error)
                continuation = nil
                return
            }

            guard let data = photo.fileDataRepresentation() else {
                continuation?.resume(throwing: CameraServiceError.noImageData)
                continuation = nil
                return
            }

            do {
                let text = try await Self.recognizeText(in: data)
                continuation?.resume(returning: text)
            } catch {
                continuation?.resume(throwing: error)
            }
            continuation = nil
        }
    }

    private static func recognizeText(in imageData: Data) async throws -> String {
        guard let cgImage = UIImage(data: imageData)?.cgImage else {
            throw CameraServiceError.noImageData
        }

        return try await withCheckedThrowingContinuation { continuation in
            let request = VNRecognizeTextRequest { request, error in
                if let error {
                    continuation.resume(throwing: error)
                    return
                }
                let observations = request.results as? [VNRecognizedTextObservation] ?? []
                let lines = observations.compactMap { $0.topCandidates(1).first?.string }
                continuation.resume(returning: lines.joined(separator: " "))
            }
            request.recognitionLevel = .accurate
            request.usesLanguageCorrection = true

            let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
            do {
                try handler.perform([request])
            } catch {
                continuation.resume(throwing: error)
            }
        }
    }
}
