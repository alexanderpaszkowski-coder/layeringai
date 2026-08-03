import Foundation
import SwiftData

/// A lightweight on-device record noting that the user owns a given
/// fragrance from the curated `LayeringCore` database.
@Model
final class OwnedFragrance {
    @Attribute(.unique) var fragranceId: String
    var dateAdded: Date

    init(fragranceId: String, dateAdded: Date = .now) {
        self.fragranceId = fragranceId
        self.dateAdded = dateAdded
    }
}
