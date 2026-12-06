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
| 11 | Bengali & English language support | ✅ Implemented + verified (device QA pending) |
| 12 | Authentication with MongoDB | ✅ Live backend integrated + verified via API; on-device QA pending (see `docs/AUTH_BACKEND.md`) |
| 13 | Search UI/UX improvement | ✅ Pill input + suggestion highlight added; existing Phase 07 search verified |
| 14 | Project cleanup & optimization | ✅ Template/tmp cleanup done; diagnostics pass |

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

## Phase 11 — Bengali & English Language Support

### Implemented
- `LanguageProvider` (`src/i18n/index.js`): Bengali (`bn`) default, English
  (`en`) second; selection persisted with AsyncStorage and restored on launch
  via `src/lib/settings-storage.js` (`read/writeLanguagePreference`, shared
  `bazardor:settings:v1` key with theme).
- Settings screen has বাংলা / English radio options; change applies app-wide
  immediately (tabs, home, categories, products, search, favorites, profile,
  settings, about, onboarding, auth, loading/empty/error states).
- Dictionary-driven i18n: Bengali source strings are keys, English is the
  lookup in `src/i18n/translations.js`; `AppText`/`AppButton`/`AppInput`
  localize exact string matches only, so product/category names from the API
  (database content) are never auto-translated.
- Bilingual formatting in `src/lib/format.js` (Bengali/English digits, prices,
  percents, units, Asia/Dhaka dates) driven by the active language.
- Fonts: local Noto Sans Bengali (includes Latin glyphs) for both languages,
  with Latin-tuned line heights for English (`src/constants/typography.js`,
  applied in `ThemeProvider`). No extra font download needed.
- **Fix this session:** the dictionary block for placeholder strings
  (`{name}`, `{count}`, `{price}`, `{query}`, `{term}`, `{status}` …) was
  corrupted by an earlier automated edit (truncated keys like `name} …`,
  stray leading `"` in values) — 31 `t()` strings had no working entry.
  Rebuilt that block with correct full-string keys + English values, added
  entries found by audit (`পণ্যের তালিকা`, onboarding illustration phrases,
  dev reset button, product-load fallback), removed the unused
  `eslint-disable` directives, and localized the onboarding illustration's
  mock prices/quantities through `formatPrice/formatPercent/formatUnit`.
  `use-products.js` fallback/throw messages now go through `t()`.

### Key files
- `src/i18n/translations.js`, `translate.js`, `language-state.js`, `index.js`
- `src/lib/settings-storage.js`, `src/lib/format.js`
- `src/components/profile/settings-screen.jsx`
- `scripts/audit-translations.cjs` (`npm run verify:i18n`) — rewritten:
  console output + exit code (previously wrote a `tmp-*.txt` file), checks
  missing entries, duplicate keys, and placeholder-fragment corruption.

### Verification
- `npm run verify:i18n` — 209 `t()` strings, 291 keys, 0 missing ✅
- `npm run verify:phases` — dictionary behaviour (bn identity, en lookup,
  interpolation, DB pass-through), persistence wiring ✅
- Device restart-persistence + visual QA still pending (no device here).

---

## Phase 12 — Authentication with MongoDB

### Backend inspection (done first, per instructions)
- Deployed backend: `https://bazar-dor-backend.vercel.app` (Node/Express +
  MongoDB + JWT). Probed live 2026-12-06 — canonical routes are
  `POST /auth/register`, `POST /auth/login`, `GET /auth/me`,
  `POST /auth/logout`; the `/api/bazardor/auth/*` alias answers identically.
- Register/login return `{success, token, accessToken, user{id,name,email,…}}`;
  JWT HS256 (`sub`/`id`, 7-day expiry at probe time). Error envelope is
  `{success:false, code, message, errors[]}` with codes `validation_error`,
  `email_taken` (409), `invalid_credentials` (401), `missing_token` /
  `invalid_token` / `token_revoked` (401). Logout **revokes** the token
  server-side. `POST /auth/forgot-password` → 404 (not implemented).
- Full contract: `docs/AUTH_BACKEND.md`. No fake/local auth anywhere;
  catalogue API (`openapi.programming-hero.com`) remains public/read-only.

### Implemented (mobile side)
- `src/services/auth-api.js` — real HTTPS client for the live contract
  above. Default base URL is the deployed backend;
  `EXPO_PUBLIC_BAZARDOR_AUTH_API_URL` overrides it for staging. Backend
  error codes (`email_taken`, `invalid_credentials`, `validation_error`
  field messages, `token_revoked`, 503…) map to localized BN/EN messages.
  Accepts `token`/`accessToken` and `id`/`_id`.
- `src/lib/auth-storage.js` — token + display profile in **Expo
  SecureStore** (`expo-secure-store` ~58.0.3, added via
  `npx expo install`, config plugin in `app.json`). Passwords never stored.
  Web (no SecureStore) falls back to AsyncStorage — native is the target.
- `src/providers/AuthProvider.jsx` — session restore via `/auth/me`;
  `401` clears the session, network errors keep the token and surface a
  retryable error. Wired in `src/app/_layout.tsx`.
- `/login` + `/register` screens (`src/components/auth/`) reusing
  `AppInput`/`AppButton`: field validation, password visibility toggle,
  loading and error states; success → `/home`. Forgot-password UI is
  intentionally absent (backend endpoint is 404 — see
  `docs/AUTH_BACKEND.md`).
- **Protected navigation** (`src/app/_layout.tsx`): session verification
  shows the branded splash; guests can only reach `/`, `/onboarding`,
  `/login`, `/register` (everything else → `/login`); signed-in users are
  bounced from `/login`/`/register` to `/home`; logout flips status to
  guest and the gate redirects automatically. A saved token that cannot
  be verified due to a network error (`error` status) is not kicked out.
- AuthProvider gained duplicate-submission guards (`busyRef`) for
  login/register/logout.
- Profile tab: account section — verified user + logout when signed in,
  otherwise guest login/register rows. Favorites stay device-local
  (no server sync invented).

### Tests actually run (live backend, 2026-12-06)
- Register fresh test account → 201 + JWT; duplicate → 409 `email_taken`;
  short password / bad email → 400 `validation_error`; wrong password and
  unknown user → 401 `invalid_credentials`; `/auth/me` valid → 200,
  missing token → 401 `missing_token`, forged token → 401 `invalid_token`;
  `/auth/logout` → 200 and the revoked token then → 401 `token_revoked`;
  `/health` → 200 (one earlier transient 503 on cold start).
- **Incident fixed same day:** backend returned 500 on every route because
  Vercel production env was missing `MONGODB_URI`/`JWT_SECRET`/
  `JWT_EXPIRES_IN` (`connectDB()` threw pre-Express). Vars were re-added
  from the backend's local `.env` + `vercel --prod` redeploy; full flow
  re-verified green. Mobile client hardened with 30 s timeout, one retry
  on network/503/500, `/health` warm-up ping, clearer 500 message.
- **Database switched to `bazardor_mobileApp`** (Vercel
  `MONGODB_DB_NAME`, same day): verified a fresh registration exists in
  `bazardor_mobileApp.users` (bcrypt hash) and not in old `bazardor`;
  CORS allowlist set to localhost:8082/8081 + production website
  (preflight verified, untrusted origins get no CORS headers);
  `NODE_ENV=production` fixed on Vercel; backend suite 21/21 tests pass.
  Accounts from the old DB (incl. earlier test accounts) must re-register.
- `npx tsc --noEmit`, `npx expo lint`, `npm run verify:phases`,
  `npm run verify:i18n`, `npm run verify:search`, `npx expo-doctor`,
  `expo export` android/ios/web — pass.
- On-device gate/lifecycle QA (restart restore, SecureStore hardware,
  visuals) was **not** run — no device/emulator in this environment.

---

## Phase 13 — Search UI Improvement

Existing Phase 07 search already covered suggestions, debounce (220 ms),
recent history (+ clear), category/price filters, sorting,
loading/error/empty states, BN+EN partial matching (Bengali name + English
slug) and ProductCard results. This session added:

- **Pill-shaped search fields**: new optional `fieldStyle` prop on
  `AppInput`; Search screen + Home search bar now use
  `borderRadius: radius.full` (green/white branding unchanged).
- **Matched-text highlighting** in live suggestions: the matched substring
  of the product name renders in primary green
  (`SearchSuggestionRow` now takes `query`).
- Re-verified: `npm run verify:search` (live API: Bengali/English/partial
  search, category + price filtering, sorting, suggestions cap) ✅ and
  `npm run verify:phases` search checks ✅.
- No API change: the live API has no search endpoint (verified in Phase 07),
  so the shared 60 s catalogue cache is filtered locally — no per-keystroke
  requests. Responsive 2/3-column results already in place.

---

## Phase 14 — Project Cleanup & Optimization

### Audited before deleting
Every candidate was checked for imports/references (incl. platform-variant
and Expo-config usage) and `git status` was reviewed. `src/app/**` routes,
`src/global.css` (imported by `constants/theme.js`),
`src/hooks/use-color-scheme.web.ts` (Metro platform variant),
`assets/expo.icon/` (Icon Composer project, purpose uncertain) and fonts were
**kept**. Dependencies `@expo/ui`, `expo-glass-effect`, `expo-device` have no
code imports but were **kept**: Expo Router UI / native peer requirements
could not be confirmed safe to remove without a native build, so per the
rules they are reported here instead of removed.

### Deleted (reason: referenced only by each other / template tooling)
- Expo template demo cluster: `themed-view.tsx`, `themed-text.tsx`,
  `hint-row.tsx`, `web-badge.tsx`, `animated-icon.tsx`,
  `animated-icon.web.tsx`, `animated-icon.module.css`,
  `ui/collapsible.tsx`, `external-link.tsx`, `hooks/use-theme.ts`,
  `navigation/placeholder-screen.jsx` (superseded by real Favorites/Profile).
- Demo assets used only by that cluster / template reset script:
  `expo-badge*.png`, `expo-logo.png`, `logo-glow.png`, `react-logo*.png`,
  `tutorial-web.png`, `android-icon-background.png` (0 references;
  `app.json` uses foreground/monochrome + solid background),
  `assets/images/tabIcons/` (6 files).
- `scripts/reset-project.js` (+ `reset-project` npm script + README section):
  template tool that would wipe this finished app back to a blank starter.
- 15 untracked temp files from the earlier i18n session:
  `scripts/tmp-*.cjs|json|txt` (no package/src references).

### After cleanup
- `npx tsc --noEmit` ✅, `npx expo lint` ✅ (0 problems),
  `npx expo-doctor` ✅ 20/20,
  `npx expo export` android ✅ / ios ✅ / web ✅ (JS bundles; not native
  APK/IPA builds),
  `npm run verify:search` ✅, `npm run verify:i18n` ✅,
  `npm run verify:phases` ✅.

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
| i18n audit (Phases 11–12) | `npm run verify:i18n` | ✅ 209 t() strings, 0 missing |
| Phase 11–13 checks | `npm run verify:phases` | ✅ 8/8 checks |
| Auth flow vs live backend | register/login/me/logout + error cases (see Phase 12) | ✅ Pass (API level) |
| Registration/login/logout on device | — | ⏳ Not run: no device/emulator in this env |

> `expo export` bundles JS for each platform; it is **not** a native APK/IPA
> build. Native EAS builds were not run (see below).

### Verified live-data facts used in tests
- `চাল` search → 4 products; `CHAL` → 4 (case-insensitive).
- `sobji` category → 5 products.
- All products → 33; categories → 8.

---

## Pending / manual (not executable here)

- **Auth on-device QA (Phase 12 remaining):** run the app on a device —
  guest redirect to login, register/login, restart session restore,
  logout → login, SecureStore persistence. Backend side is verified.
  Privacy copy in Settings/About should be updated to disclose account
  data processing now that login is live. Delete the verification test
  account (`docs/AUTH_BACKEND.md`) from MongoDB when done with it.
  Forgot-password needs a backend endpoint first (currently 404).
- EAS login + real Android APK/AAB build.
- EAS iOS build (needs Apple Developer account + credentials).
- Physical-device QA across the 19 test cases in the RELEASE guide, plus:
  language switch/persistence after restart, search pill/highlight visuals.
- `npm audit` shows 3 moderate transitive `minimatch` advisories via Expo
  tooling; `npm audit fix --force` would downgrade Expo to 52 and was **not**
  run.

---

## How to continue
1. Read this file, `docs/RELEASE_GUIDE.md` and `docs/AUTH_BACKEND.md`.
2. Run `npm run verify:search`, `npm run verify:i18n`, `npm run verify:phases`,
   `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor`.
3. Phase 12 is integrated with the live backend; remaining step is
   on-device QA (guest gate, restart restore, logout) — see
   `docs/AUTH_BACKEND.md` for the verified contract.
4. Complete remaining manual device QA and EAS builds when credentials exist.
