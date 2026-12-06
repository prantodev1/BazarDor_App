# Bazar Dor — Implementation Progress

> এই ফাইলটি Phase 01–10 এর কাজের অবস্থা, পরিবর্তিত ফাইল, যাচাইয়ের ফলাফল এবং
> বাকি থাকা ম্যানুয়াল কাজের রেকর্ড রাখে। নতুন সেশনে কাজ শুরু করার আগে এই ফাইল
> পড়ুন এবং শেষ অসম্পূর্ণ কাজ থেকে শুরু করুন।

Last updated: 2026-12-06

---

## Project snapshot

| Item | Value |
| --- | --- |
| App name | Bazar Dor (বাজার দর) |
| Framework | Expo SDK 58 + React Native 0.88 |
| Language | JavaScript (JSX) |
| Navigation | Expo Router (file-based, `src/app/`) |
| Android package | `com.prantodev.bazardor` |
| iOS bundle ID | `com.prantodev.bazardor` |
| Version / build | `1.0.0` / `1` |
| API base | `https://openapi.programming-hero.com/api/bazardor` |
| Categories / products | 8 / 33 (live API) |
| EAS | `eas.json` with development / preview / production |

---

## Phase status overview

| Phase | Scope | Status |
| --- | --- | --- |
| 01 | Project setup, theme system, fonts | ✅ Done (pre-existing) |
| 02 | Design system, providers, components | ✅ Done (pre-existing) |
| 03 | Splash gate + onboarding | ✅ Done (pre-existing) |
| 04 | Home screen | ✅ Done (pre-existing) |
| 05 | Bottom tabs + categories | ✅ Done (pre-existing) |
| 06 | Product listing + details | ✅ Done (pre-existing) |
| 07 | Search & filtering | ✅ Implemented |
| 08 | Favorites & local storage | ✅ Implemented |
| 09 | Profile, settings & API review | ✅ Implemented |
| 10 | Testing, optimization & release prep | ✅ Code + docs done, build/manual QA pending |

---

## Phase 07 — Search & Filtering

### Implemented
- Dedicated `/search` route (`src/app/search.jsx`) with optional `?q=` param.
- Search screen: Bengali title **পণ্য খুঁজুন**, placeholder **পণ্য খুঁজুন...**,
  search icon, clear (✕) button.
- Bengali + English search, partial/token matching, case-insensitive.
- Debounced typing (220 ms) — no request per keystroke.
- Live suggestions (max 6) that open the existing Product Details route.
- Category filter strip + filter bottom sheet (category + min/max price).
- Sort bottom sheet: relevance, price ascending, price descending, Bengali name.
- Recent searches: saved, re-runnable, individually removable, clear-all with
  confirmation, persisted across restarts.
- Loading, error, empty and no-match states, all in Bengali.
- Home search field now navigates to `/search` instead of showing a notice.

### Key files
- `src/components/search/search-screen.jsx` — main screen + state.
- `src/components/search/recent-searches.jsx` — history chips.
- `src/components/search/search-filter-sheet.jsx` — category/price filters.
- `src/components/search/sort-sheet.jsx` — sorting.
- `src/components/search/search-results.jsx` — grid + empty state.
- `src/components/search/search-suggestion-row.jsx` — suggestion row.
- `src/components/search/index.js` — barrel export.
- `src/lib/product-search.js` — pure filter/sort/normalize helpers.
- `src/lib/search-history-storage.js` — versioned AsyncStorage adapter.
- `src/hooks/use-search-history.js` — history state + persistence.
- `src/hooks/use-debounced-value.js` — debounce hook.
- `src/app/search.jsx` — route.

### Notes
- The API has no search endpoint. Verified: `/products?search=`, `?q=` and
  `?query=` all return `[]`. Search therefore filters the real `/products`
  payload locally via the shared catalogue cache.
- English search matches the real transliterated `slug` (e.g. `sorno-machi-chal`)
  because the API exposes no English name field.

---

## Phase 08 — Favorites & Local Storage

### Implemented
- `FavoritesProvider` shared context; hearts stay in sync on every screen.
- Heart on product cards (grid + compact) and on Product Details header.
- Favorites tab **আমার পছন্দের পণ্য**: image, name, current price, unit, heart,
  and navigation to details.
- Empty message exactly: **“এখনো কোনো পণ্য পছন্দের তালিকায় যোগ করেননি।”**
- Stores unique product IDs only; details always come from live API data.
- Duplicates prevented; favorites persist across app restarts.
- Missing/stale saved IDs are detected and can be removed by the user.
- Storage errors surface a non-blocking warning; in-memory favorites keep
  working for the session.

### Key files
- `src/providers/FavoritesProvider.jsx`
- `src/lib/favorites-storage.js`
- `src/components/favorites/favorite-button.jsx`
- `src/components/favorites/favorites-screen.jsx`
- `src/components/favorites/index.js`
- `src/app/(tabs)/favorites.jsx`
- Modified: `src/components/products/product-card.jsx`,
  `src/components/products/product-details.jsx`.

---

## Phase 09 — Profile, Settings & API Integration

### Implemented
- Profile tab (`/profile`): logo, app name **বাজার দর**, description, version,
  Settings, About, website + GitHub links. No fake user accounts.
- Settings screen (`/settings`): Light / Dark / System theme, persisted in
  AsyncStorage and applied app-wide (including status bar). Language shown as
  Bengali (primary); no non-functional English switch. Search-history clear.
- About screen (`/about`): name, version, description, verified website, GitHub,
  data-source URL, privacy note. No invented privacy-policy URL.
- API review:
  - Centralized base URL in `src/services/bazardor-api.js`.
  - Env override via `EXPO_PUBLIC_BAZARDOR_API_URL`; validated to be absolute
    HTTP(S), otherwise falls back to the verified live API.
  - Loading/error/retry states reused across screens.
  - 60s catalogue cache + request abortion to avoid duplicate requests.
  - No credentials exposed; backend untouched.

### Key files
- `src/components/profile/profile-screen.jsx`
- `src/components/profile/settings-screen.jsx`
- `src/components/profile/about-screen.jsx`
- `src/components/profile/menu-row.jsx`
- `src/components/profile/index.js`
- `src/app/(tabs)/profile.jsx`, `src/app/settings.jsx`, `src/app/about.jsx`
- `src/lib/settings-storage.js`
- Modified: `src/providers/ThemeProvider.jsx`, `src/app/_layout.tsx`,
  `src/services/bazardor-api.js`.

---

## Phase 10 — Testing, Optimization & Release Prep

### Bug fixes & hardening
- Root providers now wrap navigation (`ThemeProvider` + `FavoritesProvider`).
- Dynamic status bar follows the resolved theme.
- Native splash hidden on root once fonts load, fixing splash on deep links
  (previously only the `/` gate hid it).
- Theme preference no longer overwritten by a late storage read.
- Favorites no longer clobbered by a late storage read.
- Invalid/relative API base URL falls back to the verified API.
- Product-card compact layout no longer overflows (badge + heart together).
- Favorite button only renders when a real product object exists.
- Stack screens use bottom safe-area edges to avoid the home indicator overlap.
- Android keyboard mode set to `resize`.

### Branding & configuration (`app.json`)
- App name `Bazar Dor`, slug `bazar-dor`.
- Android package + iOS bundle ID `com.prantodev.bazardor`.
- Version `1.0.0`, `versionCode` 1, iOS `buildNumber` 1.
- Branded icon set generated from `scripts/generate-brand-icons.cjs`
  (`npm run brand:icons`): icon, adaptive foreground, monochrome, splash, favicon.
- Splash plugin with `#F1F6F1` background and centered brand mark.

### EAS
- `eas.json` with `development`, `preview` (APK, internal), `production`
  (AAB, `autoIncrement`). `submit.production` present.
- `expo-dev-client` added for the development profile.
- `expo-doctor` 20/20 checks passed.

### Verification scripts
- `scripts/verify-search.cjs` (`npm run verify:search`): runs against live API
  data and mocked AsyncStorage.
- `scripts/generate-brand-icons.cjs` (`npm run brand:icons`): regenerates icons.

---

## Verification actually executed

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | ✅ Pass |
| Lint | `npx expo lint` | ✅ Pass |
| Search/storage logic vs live API | `npm run verify:search` | ✅ Pass (all assertions) |
| Expo Doctor | `npx expo-doctor` | ✅ 20/20 |
| Android bundle | `npx expo export --platform android` | ✅ Bundled |
| iOS bundle | `npx expo export --platform ios` | ✅ Bundled |
| Web bundle | `npx expo export --platform web` | ✅ Bundled |

> `expo export` bundles JS for each platform; it is **not** a native APK/IPA
> build. Native EAS builds were not run (see below).

### Verified live-data facts used in tests
- `চাল` search → 4 products; `CHAL` → 4 (case-insensitive).
- `sobji` category → 5 products.
- All products → 33; categories → 8.

---

## Pending / manual (not executable here)

- EAS login + real Android APK/AAB build.
- EAS iOS build (needs Apple Developer account + credentials).
- Physical-device QA across the 19 test cases in the RELEASE guide.
- `npm audit` shows 3 moderate transitive `minimatch` advisories via Expo
  tooling; `npm audit fix --force` would downgrade Expo to 52 and was **not**
  run.

---

## How to continue
1. Read this file and `docs/RELEASE_GUIDE.md`.
2. Run `npm run verify:search`, `npx tsc --noEmit`, `npx expo lint`,
   `npx expo-doctor`.
3. Complete remaining manual device QA and EAS builds when credentials exist.
