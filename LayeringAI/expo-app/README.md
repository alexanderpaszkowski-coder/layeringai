# LayeringAI (Expo)

A React Native (Expo) build of LayeringAI, made so the app can be previewed
instantly in **Expo Go** on a real iPhone, without Xcode, a Mac, or an Apple
Developer account. This mirrors the native SwiftUI app in `../LayeringAI`:
same design language, same layering engine and dataset, same screens.

## Open it in Expo Go

1. Install [Expo Go](https://expo.dev/go) on your iPhone from the App Store.
2. On a computer, from this directory:

   ```bash
   npm install
   npx expo start
   ```

3. Scan the QR code that appears in the terminal with your iPhone's camera
   (or the Expo Go app). Your phone and computer should be on the same
   Wi-Fi network. If they are not (or the QR code will not connect), run
   `npx expo start --tunnel` instead, which routes the connection over the
   internet.

That's it. No build step, no Xcode, no simulator.

## What is here

- **`src/core/`**: a TypeScript port of the native app's `LayeringCore`
  package: the canonical fragrance catalog (`src/core/catalog/`, mirroring
  `CanonicalFragrance`/`NoteReference`/`SourceRecord`/note+accord taxonomy
  from the Swift side, generated from the same
  `Core/Scripts/migrate_to_catalog.py` script so `catalog.json` can't drift
  between platforms), the rule-based layering compatibility engine, and the
  fuzzy text matcher. Covered by its own test suite (`npm test`, via
  Vitest), independent of React Native.
- **`src/components/`**: the design system (`RoundedCard`, `PillBadge`,
  `CompatibilityBar`, `theme.ts`) mirroring the native app's soft,
  rounded-square, Apple-like look, plus the shared `AddFragranceSheet`
  search modal.
- **`src/app/`**: Expo Router file-based screens: onboarding, a four tab
  layout (Home, Collection, Discover, Settings), a fragrance detail screen,
  and the Scan flow.
- **`src/store/`**: a small persisted store (Zustand + AsyncStorage) for the
  onboarding flag, appearance preference, and the owned fragrance
  collection, replacing SwiftData/`@AppStorage` from the native build.

## About the Scan flow in Expo Go

Expo Go only runs the fixed set of native modules bundled inside the Expo
Go client app itself. There is no on-device text recognition module in
that set (real OCR needs a custom native module, which requires a
development build or ejecting, not Expo Go). So in this build, Scan:

- Opens the camera and lets you take a photo of a label, for the full
  camera capture experience.
- After capturing, honestly shows "no confident match" rather than
  pretending to have read the label, and offers manual search right away.
- Manual search always works and is the reliable way to find a fragrance
  in this Expo Go build.

The native SwiftUI app (`../LayeringAI`) uses Vision framework OCR for a
real (if still approximate) label-reading experience, since that framework
is available to a real Xcode build. Bringing that same capability to this
Expo build would mean either creating a development build with a native
text-recognition module, or calling a cloud OCR API over the network,
neither of which was done here to keep this a true, no-setup Expo Go
experience.

## Everything else matches the native app

- The layering engine, family compatibility table, note-overlap scoring,
  and rationale text are a line-for-line port of the native
  `LayeringEngine`, including the same three seeded `expertApproved` demo
  pairs.
- The fragrance catalog is the exact same `catalog.json` used by the native
  app: 92 fragrance variants, most carried over from the original 90-entry
  curated demo dataset (marked `needsReview`, approximate, not an official
  reference), plus a handful of `verified` fixtures sourced from official
  brand pages / strong multi-source consensus (see the root README's
  "The fragrance catalog" section for details).
- No em dashes anywhere in the app's copy.

## Scripts

```bash
npm install        # install dependencies
npx expo start      # run the dev server, scan the QR code with Expo Go
npm run typecheck   # TypeScript, no emit
npm test            # Vitest suite for the core data model / engine / matcher
```

## Verification done in this (Linux, no iOS device) environment

- `npm run typecheck`: no TypeScript errors.
- `npm test`: 43/43 Vitest tests pass, covering the ported layering engine,
  family compatibility table, fuzzy matcher (including a noisy-OCR-text case
  and a check that no rationale ever contains an em dash), and the canonical
  catalog layer (note/accord taxonomy normalization, source authority
  resolution, verification-state safety, catalog integrity, and Swift/TS
  layering-score parity fixtures).
- `npx expo export --platform ios`: Metro successfully bundled the entire
  app (1209 modules, no errors), which exercises every screen's imports and
  JSX and is a strong signal the app will run in Expo Go.
- `npx expo start`: the dev server boots cleanly and serves the bundle.
- Actually scanning the QR code with a physical iPhone was not possible
  from this environment, so do a real device check after pulling this
  branch.
