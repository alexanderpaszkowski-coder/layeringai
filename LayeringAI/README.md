# LayeringAI

A native iOS app for finding fragrance layering combinations. Scan what you
own, or a bottle at a store, and get a short, honest suggestion for what to
layer with it, backed by an on-device compatibility engine.

## Two ways to run this app

- **Native SwiftUI app** (`LayeringAI/`, `Core/`): the full native build,
  requires Xcode and a Mac (or an iOS device) to run.
- **Expo app** (`expo-app/`): a React Native port of the same app, design,
  and layering logic, made to be opened instantly in **Expo Go** on a real
  iPhone with no Mac, Xcode, or Apple Developer account needed. See
  [`expo-app/README.md`](expo-app/README.md) for how to run it.

Both share the same design language, the same curated fragrance dataset,
and the same layering compatibility engine (the Expo app has its own
TypeScript port of it, tested with Vitest instead of `swift test`).

## What is here

- **`LayeringAI/`**: the SwiftUI app (iOS 17+, SwiftData for local storage).
- **`Core/`**: `LayeringCore`, a small, dependency-free Swift package with the
  fragrance data model, the layering compatibility engine, and the fuzzy text
  matcher used by the scan flow. It has its own unit tests and builds
  independently of UIKit/SwiftUI, so it can be developed and tested even
  outside Xcode.
- **`expo-app/`**: the Expo/React Native port, runnable in Expo Go. See its
  own README for setup and the differences in how its scan flow works.
- **`Scripts/generate_xcodeproj.py`**: regenerates
  `LayeringAI.xcodeproj/project.pbxproj` from a simple file list. Re-run this
  after adding or removing Swift files under `LayeringAI/`.
- **`Core/Scripts/generate_fragrances.py`**: regenerates
  `Core/Sources/LayeringCore/fragrances.json`, the bundled fragrance dataset.

## Opening the app

1. Open `LayeringAI.xcodeproj` in Xcode 15 or later.
2. Xcode will resolve the local `Core` Swift package automatically (it is
   referenced as a local package dependency, not a remote one, so nothing
   needs to be downloaded).
3. Select an iOS 17+ simulator or device and run.

The first launch asks for camera permission when you try Scan. The camera
usage description is already set in `LayeringAI/Resources/Info.plist`.

## How the app is put together

- **Onboarding** leads to a four tab layout: Home, Collection, Discover, and
  Settings. Scan opens as a full screen camera flow from Home or Collection.
- **My Collection** stores the fragrances a user owns locally with
  SwiftData (`OwnedFragrance`), referencing entries in the bundled
  `LayeringCore` fragrance database by id.
- **Scan** captures a photo, reads the label with Vision's on-device OCR,
  and fuzzy-matches the text against the local database. This intentionally
  does not attempt true photo-based product recognition, since that would
  require a trained model or a paid vision API. If no confident match is
  found, the flow falls back to manual search.
- **Fragrance Detail** shows notes and a horizontally scrolling row of the
  best layering matches, each with a compatibility score and a short,
  plain-language reason.
- **Discover** is a searchable, filterable grid of the full curated
  database.
- **Settings** includes an appearance toggle and a roadmap card describing
  the planned "Scent Experts" feature: a future integration point where real
  experts review and approve specific layering combinations. A few demo
  pairs are already flagged `expertApproved` in the engine as a placeholder
  for that feature.

## The layering engine

`LayeringEngine` (in `Core/Sources/LayeringCore/LayeringEngine.swift`) scores
any two fragrances using:

- A hand-authored compatibility table between the ten scent families used in
  the app (citrus, aromatic, woody, amber, spicy, floral, gourmand, aquatic,
  green, musk), based on common fragrance layering guidance.
- Shared note overlap between the two fragrances' top, mid, and base notes.
- A short rationale string generated from whichever signal drove the score
  (a shared base note, a well-known family pairing, or a more general
  contrast), and an `expertApproved` flag for the few seeded demo pairs.

## The fragrance dataset

`Core/Sources/LayeringCore/fragrances.json` bundles 90 well-known colognes
and perfumes across the ten scent families. The notes and family assigned to
each entry are a curated approximation, compiled for demonstration purposes.
They are not sourced from or verified against any fragrance house and should
not be treated as an authoritative reference for any specific product.

## Known limitations of this build

This project was built in a Linux-only cloud environment with no Xcode or
iOS Simulator available, so a few things could not be verified directly here
and are worth a final pass in Xcode on a Mac:

- The `LayeringCore` package (data model, layering engine, fuzzy matcher) was
  built and unit tested with the open source Swift toolchain for Linux.
  `swift test` passes all 12 tests in `Core/Tests`.
- The SwiftUI, SwiftData, AVFoundation, and Vision code in `LayeringAI/`
  could only be checked with a syntax-only parse pass (`swiftc -parse`),
  since those frameworks are Apple-platform only. A full build in Xcode is
  the real correctness check, and is worth doing before running on a device.
- `LayeringAI.xcodeproj/project.pbxproj` was generated by a script and
  validated by loading it with the `pbxproj` Python library and inspecting
  its structure (targets, build phases, package dependency wiring, build
  settings), but it has not been opened in Xcode itself.
- The scan flow's OCR-based matching is a reasonable first version, not true
  image-based product recognition. It works best when a label's text is
  clearly visible.

## Regenerating the Xcode project or the dataset

```bash
# After adding/removing Swift files under LayeringAI/
python3 Scripts/generate_xcodeproj.py

# After editing the curated fragrance list
python3 Core/Scripts/generate_fragrances.py
```

## Running the Core package tests

```bash
cd Core
swift test
```
