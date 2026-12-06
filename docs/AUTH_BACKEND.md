# Authentication — live backend contract & mobile integration

Last verified against the deployed backend on 2026-12-06 with real
register/login/me/logout calls (see "Verification" below).

## Backend (deployed)

- Base URL: `https://bazar-dor-backend.vercel.app` (public URL only — no
  MongoDB credentials or JWT secrets ever ship in the mobile app).
- **Database: `bazardor_mobileApp`** (Vercel env `MONGODB_DB_NAME`, set
  2026-12-06; code default in `database.js` is `bazardor` when the env var
  is unset — production must keep the env var set). Verified live: a fresh
  registration lands in `bazardor_mobileApp.users` (bcrypt `$2b$` hash) and
  does **not** exist in the old `bazardor` DB. Accounts created before the
  switch (including earlier test accounts) live in the old DB and can no
  longer log in — users must register again in the new DB.
- **CORS (`CLIENT_URL` on Vercel, comma-separated, no wildcard):**
  `http://localhost:8082` (Expo web dev), `http://localhost:8081`,
  `https://my-bazardor-app.vercel.app` (production website). Verified:
  preflight from `localhost:8082` → 204 + `Access-Control-Allow-Origin`
  echo; untrusted origin → no CORS headers (browser blocks it).
  `NODE_ENV=production` on Vercel (the localhost dev bypass in
  `app.js` is intentionally off in production; the explicit allowlist
  above covers local dev).
- The same routes answer under both prefixes:
  - `https://bazar-dor-backend.vercel.app/auth/*` ← mobile app default
  - `https://bazar-dor-backend.vercel.app/api/bazardor/auth/*` (alias)
- `GET /` → service info; `GET /health` → `{success, status, database}`.
  One probe returned `503 database:disconnected` on a cold start and `200`
  seconds later — transient serverless cold-start behaviour, not an app bug.
  The client maps `503` to a "server temporarily unavailable" message.

> **Incident 2026-12-06 (login/register broken, then fixed):** every route
> returned `500 server_error` because the Vercel production project was
> missing `MONGODB_URI`, `JWT_SECRET` and `JWT_EXPIRES_IN` env vars
> (`vercel env ls production` showed only `PORT`, `NODE_ENV`,
> `CLIENT_URL`, `DNS_SERVERS`), so `connectDB()` threw before Express ran.
> Fixed by adding the three vars from the backend's local `.env` (values
> never printed/committed to the mobile repo) and redeploying with
> `vercel --prod`; `/health` then returned `200 ok / database connected`
> and the full auth flow verified again. **Do not remove those env vars.**
> The mobile client also retries once on network/503/500 and warm-pings
> `/health` on launch to survive cold starts.

## Endpoints (exact, probed)

| Endpoint | Auth | Request | Success | Errors |
| --- | --- | --- | --- | --- |
| `POST /auth/register` | — | `{name, email, password}` | `201 {success, message, token, accessToken, user}` | `400 validation_error` (field `errors[]`), `409 email_taken` |
| `POST /auth/login` | — | `{email, password}` | `200` same shape as register | `400 validation_error`, `401 invalid_credentials` |
| `GET /auth/me` | `Bearer <token>` | — | `200 {id,name,email,role,isActive,createdAt,updatedAt,user:{…}}` | `401 missing_token` / `invalid_token` / `token_revoked` |
| `POST /auth/logout` | `Bearer <token>` | `{}` | `200 {success, message}` — **revokes the token server-side** | — |
| `POST /auth/forgot-password` | — | — | **404 not_found — not implemented** | Do not build UI for this yet |

- `user` object: `{id, name, email, role, isActive, createdAt, updatedAt}`.
  The mobile client keeps only `id`/`name`/`email`.
- JWT (HS256): claims `sub` (= user id), `id`, `iat`, `exp`, `jti`;
  lifetime observed: **7 days**. The app never decodes/trusts the token
  locally — `GET /auth/me` is the source of truth on launch.
- Error envelope: `{success:false, code, message, error, errors?:[{field,message}]}`.
  Known validation messages: "Name is required", "Email is required",
  "Password is required", "Invalid email address",
  "Password must be at least 8 characters".
- Password rule (server): minimum 8 characters. Hashing (bcrypt/argon2)
  happens server-side in MongoDB; passwords are never stored on-device.

## Mobile integration (this repo)

- `src/services/auth-api.js` — real HTTPS client for the contract above.
  Default base URL = deployed backend; `EXPO_PUBLIC_BAZARDOR_AUTH_API_URL`
  (see `.env.example`) overrides it for staging. Backend error codes are
  mapped to localized BN/EN messages.
- `src/lib/auth-storage.js` — JWT + display profile in **Expo SecureStore**
  (Android Keystore / iOS Keychain). Never AsyncStorage on native (web
  preview falls back to AsyncStorage because SecureStore is unavailable
  on web). Passwords are never persisted.
- `src/providers/AuthProvider.jsx` — on launch restores the token and
  verifies it via `GET /auth/me`; `401` (invalid/expired/revoked) clears
  the session, network errors keep the token and allow offline use.
  Login/register/logout have duplicate-submission guards.
- Protected navigation (`src/app/_layout.tsx`): while the session is
  being verified the branded splash stays up. Guests (`guest` status)
  can only reach `/`, `/onboarding`, `/login`, `/register` — everything
  else redirects to `/login`; signed-in users hitting `/login` or
  `/register` are redirected to `/home`. Logout flips the status to
  `guest`, so the gate redirects to `/login` automatically.
- Login/Register screens: validation, password visibility toggle,
  loading/error states, BN/EN via the existing i18n system.
  Forgot-password UI is intentionally absent (backend endpoint is 404).

## Verification actually executed (no device/emulator available here)

Against the **live** backend:
- `POST /auth/register` with a fresh test account → `201` + JWT + user ✅
- Duplicate register → `409 email_taken` ✅
- Short password / bad email → `400 validation_error` ✅
- Wrong password & unknown user → `401 invalid_credentials` ✅
- `GET /auth/me` with valid token → `200`; no token → `401 missing_token`;
  garbage/forged token → `401 invalid_token` ✅
- `POST /auth/logout` → `200`, and the same token afterwards →
  `401 token_revoked` ✅
- `GET /health` → `200 ok / database connected` (after one transient 503)

In this repo: `npx tsc --noEmit`, `npx expo lint`, `npm run verify:i18n`,
`npm run verify:phases`, `npm run verify:search`, `npx expo-doctor`,
`expo export` (android/ios/web) — all pass.

**Not** executed here (needs a physical device/emulator): the visual
navigation gate, session restore after force-close, SecureStore on
hardware. The backend half of every one of those flows is verified above.

## Test account created during verification

- Email: `bazardor.mobile.test.1796571262072@example.com` (name "Mobile
  Test User"), created 2026-12-06 for the checks above — in the **old**
  `bazardor` DB, so it no longer logs in after the DB switch. Delete it
  from MongoDB when no longer needed. (Password/token are not stored in
  this repo.)
- DB/CORS verification account: `dbtest.1796576814195@example.com` in
  `bazardor_mobileApp` (also deletable when no longer needed).
