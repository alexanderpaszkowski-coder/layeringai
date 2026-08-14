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
  fragrance data model, the canonical catalog (see below), the layering
  compatibility engine, and the fuzzy text matcher used by the scan flow. It
  has its own unit tests and builds independently of UIKit/SwiftUI, so it can
  be developed and tested even outside Xcode.
- **`expo-app/`**: the Expo/React Native port, runnable in Expo Go. See its
  own README for setup and the differences in how its scan flow works.
- **`Scripts/generate_xcodeproj.py`**: regenerates
  `LayeringAI.xcodeproj/project.pbxproj` from a simple file list. Re-run this
  after adding or removing Swift files under `LayeringAI/`.
- **`Core/Scripts/generate_fragrances.py`**: regenerates the legacy demo
  dataset (`fragrances.json`), which is no longer loaded by the app directly
  but remains the seed input for the migration script below.
- **`Core/Scripts/migrate_to_catalog.py`**: the source of truth for the
  bundled canonical catalog. Converts the legacy dataset into the
  `CanonicalFragrance` schema, overlays a handful of hand-verified fixture
  records, and writes identical `catalog.json` / `notes-taxonomy.json` /
  test fixtures into both the Swift package and the Expo app so neither
  platform's copy can drift from the other. Re-run after editing the
  verified fixtures or the note alias table inside the script.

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

## The fragrance catalog

`Core/Sources/LayeringCore/catalog.json` is the bundled canonical catalog
(92 fragrance **variants** as of this writing), loaded through
`LocalFragranceRepository` (conforming to the `FragranceRepository`
protocol that views depend on). Each record is a `CanonicalFragrance`:
brand, name, concentration, release year, scent families, accords,
perfumers, top/heart/base notes (each preserving the source's wording
alongside a normalized note id via `NoteTaxonomy`), aliases, and a
`verificationStatus` (`verified`, `highConfidence`, `discovered`, or
`needsReview`) backed by explicit `SourceRecord` provenance.

Most of the catalog is migrated, not hand-verified: the original 90-entry
demo dataset (`fragrances.json`, cross-checked against public note pyramids
but not sourced from any fragrance house) is carried over with
`verificationStatus: needsReview`. A small set of fixtures — **Acqua di
Parma Colonia, Azzaro Pour Homme, Bleu de Chanel EDT, Dior Sauvage EDT, and
Dior Sauvage EDP** — are `verified` against official brand pages and/or
strong multi-source consensus, and demonstrate true fragrance-variant
separation (Sauvage EDT and EDP are distinct records with distinct note
pyramids, not one collapsed "Sauvage" entry). See
`Core/Scripts/migrate_to_catalog.py` for exact sources and the full
migration logic.

Fragrance ids are also the persistence key user collections reference
(`OwnedFragrance.fragranceId` / the Expo store's `ownedFragranceIds`), so
every legacy id was preserved exactly during migration; only genuinely new
records (the two Sauvage variants) got new, year-suffixed ids.

`LayeringEngine`/`FuzzyMatcher`/the current views still operate on the
original `Fragrance` shape (single family, flat note arrays) — it is now a
derived, legacy-compatible adapter over `CanonicalFragrance`
(`LocalFragranceRepository.legacyFragrance(from:)`), not a source of truth,
kept so the existing engine/UI didn't need to change in this pass. A future
engine upgrade is expected to consume `CanonicalFragrance` directly.

This phase does not yet include a remote/backend catalog or an unknown-
fragrance discovery pipeline; `FragranceRepository` is deliberately factored
so those can be added later (a `RemoteFragranceCatalogClient` plus a
composite local → remote → discovery lookup) without changing call sites.

## Known limitations of this build

This project was built in a Linux-only cloud environment with no Xcode or
iOS Simulator available, so a few things could not be verified directly here
and are worth a final pass in Xcode on a Mac:

- The `LayeringCore` package (canonical catalog, provenance/taxonomy models,
  layering engine, fuzzy matcher) was built and unit tested with the open
  source Swift toolchain for Linux (installed via `swiftly` in this
  environment). `swift test` passes all 45 tests in `Core/Tests`.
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

# After editing the curated fragrance list (feeds the migration script below)
python3 Core/Scripts/generate_fragrances.py

# After editing the verified fixtures or note alias table -- regenerates
# catalog.json / notes-taxonomy.json / test fixtures for BOTH platforms
python3 Core/Scripts/migrate_to_catalog.py
```

## Running the Core package tests

```bash
cd Core
swift test
```
