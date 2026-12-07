# Sofo app (Expo)

The mobile app from the A→Z design canvas (https://claude.ai/artifact/UxgzuazYARHsSENtFYMuFp). It reads the
site's read-only **app API v1** (`/api/app/v1/*`, see the root `CLAUDE.md`). Expo SDK 58, Expo Router, TypeScript.

## Run

```bash
npm install
EXPO_PUBLIC_SOFO_API=http://localhost:3000 npx expo start   # site running with `pnpm dev` in the repo root
```

`EXPO_PUBLIC_SOFO_API` = the site origin (default `http://localhost:3000`). For a store build set it to the
production domain in EAS env. A device on Wi-Fi needs the computer's LAN address, not `localhost`.

Checks (run before calling a change done): `npm run typecheck`, `npm run lint`, `npm test` (vitest:
`src/lib/*.test.ts` — formatting words, the offline cache, prefs parsing, notification plan, link mapping), `EXPO_PUBLIC_SOFO_API=… npm run
export:web` (web build in `dist/`). `.npmrc` sets `legacy-peer-deps=true`: vitest's optional vite peers trip
npm 10's resolver next to Expo's pinned peers; `npm ci` works with it.

Browser tests of the web build (from the repo root, CI job `app-e2e`): build the site (`pnpm build`), export the
app for the test site (`cd mobile && EXPO_PUBLIC_SOFO_API=http://127.0.0.1:3300 npx expo export --platform web
--output-dir dist`), then `pnpm test:app` (`playwright.app.config.ts`: demo site on :3300 with its own DB in
`.cache/app-e2e/`, `dist/` served on :3301 by `scripts/e2e/serve-spa.mjs`; tests in `tests/app-e2e/`). Flows:
onboarding, Tonight → title, save → My list/Alerts, Ask, Browse dub filter, cross-edition link + unchecked US title
→ "hasn't checked", offline copy, share image download; layout: no sideways scroll on a phone (Pixel 7) and a tablet
(1024×1366). Any page error fails a test.

Tablets and large windows: the app is one centred column (`src/lib/layout.ts`, `APP_MAX_W` 760, cinema black
either side). Screens size heroes and posters from `useAppWidth()`, never the raw window width; `PosterGrid` uses
3 columns on phones and 4 in the wide column; hero and title backdrops are capped (620 / 560 px high).

## Screens (`src/app/`)

| Route | Screen |
| --- | --- |
| `onboarding` | welcome (poster mosaic) → country & audio → services → alerts |
| `(tabs)/index` | Tonight: hero (Ken Burns, cheapest legal CTA), live changes strip, your services, last chance, just dubbed, trending, new |
| `(tabs)/browse` | type / dub / subtitles / free / service filters, grid, "Show more" |
| `(tabs)/ask` | Ask sofo (`/api/app/v1/ask`): "Understood" chips, the short answer for the top hit (TR strips "türkçe dublaj var mı" noise; US uses the site's `/us/search` question parser — service, language, genre, free, Turkish), matching titles, the hub link |
| `(tabs)/alerts` | inbox of real changes on saved titles (last 30 days), unread dot on the tab |
| `(tabs)/me` | My list, country & audio, services, lens, alerts, how Sofo works |
| `title/[type]/[slug]` | short answer, where to watch (cheapest highlighted), language matrix, seasons & episodes (series: dub per season, only when the service lists it per season), story + trailer, what changed, cast, more like this, sticky CTA |
| `dub` | audio hub (Türkçe dublaj / Spanish audio): just added, leaving soon, all titles with the confirmed dub (movies / series) |
| `changes` | New & leaving calendar |
| `list` | My list |
| `settings` | country & audio + services (modal) |
| `share/[type]/[slug]` | share card (modal): the 9:16 card (key art, name, facts, the cheapest legal way, the edition-language dub chip only when the service lists it, "Checked …", "legal services only", sample mark on demo data). Logo and text stay out of the top/bottom 13 % (Stories safe zone). "Share image" captures it at 1080×1920 PNG (`react-native-view-shot`) → share sheet (`expo-sharing`; web: Web Share with files, else a download); "Share link" shares the page URL |

## Rules the app keeps

- Every watch button opens the licensed service's own URL (`openService`); nothing else.
- A language shows only when the service lists it; otherwise "not confirmed" (grey), never "not available".
- "Checked …" travels with every answer; a title never checked → "Sofo hasn't checked this yet" (API 404).
- No catalogue counts. The only numbers are the user's own (saved titles, chosen services).
- Everything personal (edition, services, lens, saved ids, alerts) stays in AsyncStorage (`src/lib/prefs.tsx`);
  requests carry only public filters.
- Demo servers (`sample: true`) show a "Sample data" note on every data screen.
- Accessibility: chips/switches/radios carry `aria-checked`, tabs `aria-selected` inside a `tablist`, images are
  decorative (`alt=""` + `accessibilityLabel=""` — expo-image web only reads the latter), button and card labels
  start with their visible text (poster card: "TR DUB, Arcane, 2021 · Netflix, Türkçe dublaj").
- Reduce Motion turns off the hero drift, the live strip scroll and the poster lift.
- Offline: every good API response is saved on the phone (`src/lib/cache.ts`, AsyncStorage, 20 most recent,
  14 days at most). While a request runs the saved copy shows; if it fails for lack of a connection (or hangs
  15 s), the saved copy stays with "You’re offline. Showing what Sofo had N min ago" + Retry. Offers keep their
  own "Checked" dates. A screen never opened before shows the offline state. "Reset app" clears the copies.

## Notifications (no push server)

`src/lib/notify.ts` (native; `notify.web.ts` is a no-op): "Turn on alerts" in onboarding, or Me → Notifications,
asks the OS once and registers a background task (`expo-background-task`, OS-scheduled, minimum 12 h). The task
asks `list?ids=` for the saved titles — the same request as the Alerts inbox — and `src/lib/notify-plan.ts`
(pure, tested) picks what to announce: nothing on the first check (baseline, no backfill), each change once,
only fresh ones (≤ 7 days) not yet seen in the inbox, removals never, at most 3 a local day, one per title (the
most urgent: leaving > dub > new > subtitles). A tap opens the title (`?edition=`). The saved ids are never
stored by Sofo; there is no push token. Android channel "Alerts on saved titles", icon `assets/notification-icon.png`.
Needs a dev/EAS build (background tasks don't run in Expo Go or on the web).

## Links into the app

`src/app/+native-intent.tsx` → `src/lib/links.ts#appPathFor`: `/tr/film|dizi/{slug}` and `/us/movie|tv/{slug}`
open the title screen in that edition (`?edition=`, slugs are per edition; the title screen, its cards and answer
badges follow it), hubs open the matching screen (`/tr/turkce-dublaj` → dub hub, `/tr/ara?q=` → Ask with the
question, `/tr/diziler` → Browse series…), `sofo://` routes pass through with known params, anything else →
home. `app.config.ts` adds the iOS associated domain and Android verified intent filter for the host of
`EXPO_PUBLIC_SOFO_API` (https only); the site answers `/.well-known/apple-app-site-association` and
`/.well-known/assetlinks.json` once `APP_APPLE_TEAM_ID` / `APP_ANDROID_SHA256` are set (docs/HANDOFF.md §11).

## Home-screen widgets

"Tonight on Sofo" — iPhone/iPad (small, medium, large) and Android (resizable, 4×2 default). It shows what the app
last checked, never data of its own: `src/lib/widget-data.ts#widgetFromHome` (pure, tested) turns the Tonight
answer into a heading (your services → just got {lens} → trending), up to 6 rows (name, "Service · year", the
edition badge only when the service confirms it) and "Checked by Sofo · HH:MM" (+ "Sample data" on the demo).
A row opens the title (`sofo://title/{type}/{slug}?edition=` → `+native-intent`), the rest opens the app.

- Written when Tonight loads **live** (never from an offline copy) and by the background task (≈ 12 h, the same
  task as notifications; `refreshWidget` sends no saved ids; the task is registered once Tonight drew a widget —
  `ensureBackgroundRefresh`). "Reset app" empties it.
- iOS: `src/widgets/tonight.ios.tsx` (`expo-widgets`, SwiftUI; the `'widget'` function is serialised into the
  extension, so it uses only its props). Config plugin in `app.json`: extension `tv.sofo.app.widgets`, App Group
  `group.tv.sofo.app` (EAS creates both on the first build). iOS 16.4+.
- Android: `src/widgets/tonight-android.tsx` (`react-native-android-widget`, RemoteViews) — `tonight.android.tsx`
  saves the snapshot and redraws placed widgets; `register.android.tsx` (loaded by `index.js`) is the headless task
  the launcher wakes on add/resize/update and draws the saved snapshot. Preview `assets/widget-preview.png`.
- Web: no widget (`tonight.tsx`, `register.ts` no-ops).
- Checked here: `expo prebuild` creates both targets; the iOS layout is serialised by expo-widgets' own
  layout-registry build and renders in its JS runtime (1/3/6 rows by family, row links, empty state); the Android
  tree is built by the library's own `buildWidgetTree` in unit tests (`src/widgets/tonight-android.test.tsx`).
  Not checked: drawing on a real phone (needs a device build).

## Not built yet

- Store builds: `npx eas-cli@latest build` needs the founder's Expo account and bundle ids `tv.sofo.app`.
- Episode-level availability (seasons show episodes; offers stop at the season), Live Activities.

## Icons and splash

`python3 scripts/make-icons.py` (Pillow) draws the app icon, Android adaptive layers, splash mark and favicon in
`assets/` from the logo (orange square, white Nunito Black "s", 27 % corners). The splash stays up until the
fonts load (or fail), background #0A0B0D.

## Shared types

`src/api/types.ts` and the site's `lib/app-api/types.ts` are byte-identical: change both together. CI
(`.github/workflows/checks.yml`, job `mobile`) runs `cmp` on them, then `tsc`, `expo lint`, `npm test` and a web export.
