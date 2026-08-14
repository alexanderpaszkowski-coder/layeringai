// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "LayeringCore",
    platforms: [
        .iOS(.v17),
        .macOS(.v13),
    ],
    products: [
        .library(
            name: "LayeringCore",
            targets: ["LayeringCore"]
        ),
    ],
    targets: [
        .target(
            name: "LayeringCore",
            resources: [
                .process("fragrances.json")
            ]
        ),
        .testTarget(
            name: "LayeringCoreTests",
            dependencies: ["LayeringCore"]
        ),
    ]
)
