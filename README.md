# Formulist

A web app for hair salons that turns manual, error-prone color-formula math into a
guided calculator: mix ratios, developer volume, gray coverage, timing, and cost —
plus client history, revisit reminders, and salon analytics. Built for a single salon
running on shared Firebase infrastructure, not a multi-tenant SaaS.

## Features

- **Formula calculator** — pick a brand/line, target shade, starting level and gray
  percentage; get the color:developer ratio, gram split for a chosen total weight,
  recommended processing time, and gray-coverage strategy (fashion-only, equal mix,
  base-dominant, or natural-only for resistant gray).
- **Bleach calculator** — powder:developer ratio and safety-capped processing time for
  on-scalp lightening, with a hard ceiling and visual-check intervals.
- **Complex coloring** — compose a multi-step session (e.g. balayage: bleach sections,
  then tone) from any number of bleach/color steps; totals roll up across the whole
  appointment.
- **Color correction** — neutralize an unwanted tone (via the color-wheel complementary
  relationship) with the right corrector and technique.
- **Client history** — save applied formulas per client (formula, pricing, patch-test
  record, before/after photos), grouped into one collapsible card per client (visit
  count, last-visit date, saved phone/allergy notes when known) instead of a flat feed,
  searchable, with a "repeat formula" shortcut that reconstructs the calculator state
  from a past visit.
- **Saved client profiles** — a stylist's own client book, each identified by a real id
  (not just a name — two different clients can share one): phone, persistent allergy
  notes, and the hair canvas (porosity/thickness/chemical history) recorded on the last
  visit. Typing a name in the client-details step offers every saved match as an explicit
  pick (so "which Anna K.?" is never a guess) — picking one autofills the notes/phone
  (never overwriting anything already typed that visit) and shows that client's last
  visit's hair profile as a reference; typing a name with no match creates a new profile.
  Every saved formula is linked to that same real client id, so client history, revisit
  reminders, and repeat-formula all target the right person even when names collide.
  Private per stylist, same ownership boundary as their client history.
- **Revisit reminders** — recommends the next visit date per client based on their
  gray-coverage tier and actual visit history.
- **Salon analytics** — visit counts, client retention, popular shades, average dye
  usage and product cost, computed from saved history.
- **Editable palette (admin)** — an admin can add new shades to an existing dye line,
  mark a shade discontinued without breaking past history, or register an entirely new
  custom dye line (with its own mixing ratio and price per gram) — all live, no
  redeploy needed. See [Admin: editing the palette](#admin-editing-the-palette).
- **English / Ukrainian** UI, switchable at runtime.

## Tech stack

- [React 19](https://react.dev/) + TypeScript, built with [Vite](https://vitejs.dev/)
- [Firebase](https://firebase.google.com/): Authentication (email/password), Firestore
  (client history, palette data), Storage (before/after photos)
- [react-i18next](https://react.i18next.com/) for localization
- [Vitest](https://vitest.dev/) for unit tests

## Architecture

```
src/
  engine/          Pure calculation logic (formulas, bleach, correction, brand/shade
                    data, color-to-hex preview) — framework-agnostic, unit tested.
  components/       One folder per screen/feature (FormulaCalculator, Bleach,
                    ComplexColoring, ColorCorrection, History, Analytics, PaletteAdmin,
                    OrderList, Nav, LoginForm, LanguageSwitcher).
  history.ts        Firestore-backed client history (CRUD + legacy-shape migration).
  clients.ts        Firestore-backed per-stylist client profiles, identified by a real id
                     (not name) so two same-named clients never collide — contacts,
                     persistent allergy notes, last known hair canvas. Used by
                     SessionDetailsPanel's client picker and linked onto each saved
                     FormulaHistoryEntry via `clientId`.
  palette.ts        Firestore-backed palette data (custom brands, shade overrides) +
scripts/
  migrateBuiltInPalette.ts   One-off migration: copies the hard-coded brand charts into
                             Firestore so they become admin-editable too.
  repairMajirelPalette.ts    One-off repair: brings migrated Majirel overrides in line with
                             the New Majirel 2025 chart; dropped shades stay as discontinued.
  repairDiaPalette.ts        One-off repair: clears stale migrated Dia Light/Dia Richesse
                             overrides (1:2 ratio option; Dia Richesse → Dia Color replacement).
```

The shade/brand catalog is a merge of two sources: the built-in charts hard-coded in
`src/engine/brands.ts` / `src/engine/brands/*.ts` (Generic, Wella, L'Oréal), and
Firestore-backed admin edits (`customBrands`, `paletteOverrides` collections). A shade's
identity within a brand is **(line, code)**, not code alone — several real brand lines
legitimately reuse the same numeric code (e.g. Wella's Koleston Perfect and Color Touch,
or L'Oréal's Majirel and Inoa).

## Getting started

### Prerequisites

- Node.js 20+
- A Firebase project with **Authentication** (email/password provider), **Firestore**,
  and **Storage** enabled.

### Setup

```bash
npm install
```

Point the app at your Firebase project:

```bash
cp .env.example .env
```

Fill in the values from Firebase console → Project settings → General → Your apps → SDK
setup and configuration (these are public client identifiers, not secrets — see the
note in `src/firebase.ts`). Set a shared sign-up gate in `src/inviteCode.ts`
(`SALON_INVITE_CODE`) — anyone with this code can self-register and gets full access to
shared salon data; it's a light deterrent, not real security. Real access control lives
in `firestore.rules` (Firestore documents) and `storage.rules` (before/after formula
photos).

Deploy the security rules and composite indexes (required — Firestore/Storage deny
everything by default until rules are published, and the client-history and saved-client
queries need their composite indexes to exist before they'll run):

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules,firestore:indexes,storage
```

Run it locally:

```bash
npm run dev
```

### Admin: editing the palette

Only an account with `role: 'admin'` on its `users/{uid}` Firestore document can add
shades, discontinue shades, or add new dye lines through the in-app **Palette** screen.
There's no self-service UI for granting that role on purpose — set it by hand once, in
the Firebase console:

1. **Authentication** → find the account → copy its **User UID**.
2. **Firestore Database** → create a `users` collection → document ID = that UID →
   field `role` (string) = `admin`.

To bulk-migrate the hard-coded built-in charts into Firestore (so they become editable
the same way as anything an admin adds by hand), run the one-off script once, as an
admin account:

```bash
MIGRATION_ADMIN_EMAIL=you@salon.example MIGRATION_ADMIN_PASSWORD=*** npm run migrate:palette
```

Safe to re-run — already-migrated shades are skipped.

If a brand's built-in chart is corrected after it was already migrated (e.g. L'Oréal
Majirel was re-transcribed from the official New Majirel 2025 chart), the stale migrated
copy in Firestore shadows the fix — `getFullBrandShades` prefers an `add` override over the
base shade whenever they share a (line, code). Repair Majirel once, as an admin account. The
first command is a dry run that only prints the changes; `--apply` writes them:

```bash
MIGRATION_ADMIN_EMAIL=you@salon.example MIGRATION_ADMIN_PASSWORD=*** npm run migrate:repair-majirel
MIGRATION_ADMIN_EMAIL=you@salon.example MIGRATION_ADMIN_PASSWORD=*** npm run migrate:repair-majirel -- --apply
```

Shades the 2025 chart dropped are kept as discontinued (an admin can re-enable one in the
Palette screen). Safe to run even if Majirel was never migrated, and safe to re-run.

## Available scripts

| Command                          | Description                                          |
| -------------------------------- | ---------------------------------------------------- |
| `npm run dev`                    | Start the Vite dev server                            |
| `npm run build`                  | Type-check (`tsc -b`) and build for production       |
| `npm run lint`                   | Run ESLint                                           |
| `npm run test`                   | Run the Vitest suite                                 |
| `npm run test:e2e`               | Run the Playwright end-to-end tests (see below)      |
| `npm run preview`                | Preview a production build locally                   |
| `npm run migrate:palette`        | One-off migration of built-in shades to Firestore    |
| `npm run migrate:repair-majirel` | Updates migrated Majirel overrides to the 2025 chart |

## End-to-end tests

`npm run test:e2e` runs a handful of smoke scenarios in a real browser (Playwright,
Chromium) against the Firebase Auth and Firestore emulators. They cover what the Vitest
suite cannot: real layout at phone width, real Firestore reads and writes, and the real
`firestore.rules`.

The command starts the emulators, Playwright starts the app with `vite --mode e2e`
(config in `.env.e2e`: placeholder values and a `demo-` project id, so nothing can reach a
real Firebase project), and `e2e/global-setup.ts` creates the test accounts. Everything
is discarded when the run ends.

One-time setup:

- Java 21 or newer on the `PATH` (the Firestore emulator needs it).
- `npx playwright install chromium` to download the browser.

Scenarios live in `e2e/*.spec.ts`. After a failure, `test-results/` holds a screenshot
and a trace; open the trace with `npx playwright show-trace <path to trace.zip>`.

In CI they run as the separate `e2e` job, which is not required for merging.

## Releasing

`package.json`'s `version` (SemVer) is the single source of truth: the web build shows it
in the account menu and tags Sentry events with it, and `android/app/build.gradle` derives
`versionName` and `versionCode` (`major*10000 + minor*100 + patch`) from it. Every release
— a web deploy or a Play upload — is a new version.

1. On a release branch, add a section for the new version to `CHANGELOG.md`.
2. `npm version patch|minor|major --no-git-tag-version` — bumps `package.json`
   (PATCH: fixes; MINOR: new features, brands, modes; MAJOR: data changes older app
   versions can't read). Commit, push and merge the PR: `main` is protected, and merging
   deploys the web app to Cloudflare Workers through GitHub Actions.
3. On the merged `main`: `git tag vX.Y.Z && git push origin vX.Y.Z`.
4. `npm run android:aab` for the Play Store bundle.
