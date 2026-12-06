/**
 * Bazar Dor authentication API client.
 *
 * Live backend (verified by probing + a real register/login/me flow,
 * 2026-12-06): https://bazar-dor-backend.vercel.app
 *
 *   POST /auth/register { name, email, password }
 *     -> 201 { success, message, token, accessToken, user:{id,name,email,role,isActive,createdAt,updatedAt} }
 *   POST /auth/login    { email, password }
 *     -> 200 (same shape as register)
 *   GET  /auth/me       Authorization: Bearer <token>
 *     -> 200 { id, name, email, ..., user:{...} } | 401 missing_token/invalid_token
 *   POST /auth/logout   Authorization: Bearer <token> -> 200 { success, message }
 *
 * The same routes also answer under /api/bazardor/auth/* (alias), so an
 * env override may point at either the host root or host + /api/bazardor.
 * JWT is HS256 with sub/id claims and a 7-day expiry at probe time — the
 * client never decodes or trusts the token locally; /auth/me is the source
 * of truth and a 401 there means the session is over.
 *
 * Error envelope: { success:false, code, message, error, errors?:[{field,message}] }
 * Codes seen live: validation_error (400), email_taken (409),
 * invalid_credentials (401), missing_token/invalid_token (401),
 * not_found (404). Passwords are hashed on the backend; the app only sends
 * them in the request body over HTTPS and never stores them.
 * See docs/AUTH_BACKEND.md for the full contract.
 */

import { getCurrentLanguage } from '@/i18n/language-state';
import { t } from '@/i18n/translate';

const REQUEST_TIMEOUT_MS = 30000;

/** Deployed production auth backend (public URL only — no secrets). */
export const DEFAULT_AUTH_API_BASE_URL =
  'https://bazar-dor-backend.vercel.app';

const configuredAuthUrl =
  typeof process !== 'undefined'
    ? process.env?.EXPO_PUBLIC_BAZARDOR_AUTH_API_URL
    : undefined;

const candidateAuthUrl = configuredAuthUrl?.trim();

/**
 * Auth base URL. A valid EXPO_PUBLIC_BAZARDOR_AUTH_API_URL override wins;
 * otherwise the deployed production backend is used.
 */
export const AUTH_API_BASE_URL = (
  candidateAuthUrl && /^https?:\/\//i.test(candidateAuthUrl)
    ? candidateAuthUrl
    : DEFAULT_AUTH_API_BASE_URL
).replace(/\/+$/, '');

export function isAuthConfigured() {
  return /^https?:\/\//i.test(AUTH_API_BASE_URL);
}

export class AuthApiError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = 'AuthApiError';
    this.cause = options.cause;
    this.code = options.code ?? null;
    this.status = options.status ?? null;
    this.fieldErrors = options.fieldErrors ?? null;
  }
}

/** Backend validation messages (English) -> Bengali dictionary sources. */
const SERVER_MESSAGE_TO_BENGALI = {
  'Name is required': 'নাম প্রয়োজন',
  'Email is required': 'ইমেইল ও পাসওয়ার্ড দিন',
  'Password is required': 'ইমেইল ও পাসওয়ার্ড দিন',
  'Password must be at least 8 characters': 'পাসওয়ার্ড অন্তত ৮ অক্ষরের হতে হবে',
  'Invalid email address': 'সঠিক ইমেইল ঠিকানা দিন',
};

function localizeServerMessage(message) {
  if (!message || typeof message !== 'string') {
    return t('অ্যাকাউন্টে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
  }
  const bengaliSource = SERVER_MESSAGE_TO_BENGALI[message];
  if (bengaliSource) return t(bengaliSource);
  // Unknown server text: show it in English mode, generic localized text
  // in Bengali mode (never leak raw server internals to BN users).
  return getCurrentLanguage() === 'en'
    ? message
    : t('অ্যাকাউন্টে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
}

function toAuthApiError(status, payload) {
  const code = typeof payload?.code === 'string' ? payload.code : null;
  const fieldErrors = Array.isArray(payload?.errors) ? payload.errors : null;

  if (code === 'email_taken' || status === 409) {
    return new AuthApiError(t('এই ইমেইলে আগেই অ্যাকাউন্ট আছে'), {
      code: code ?? 'email_taken',
      status,
    });
  }
  if (code === 'invalid_credentials') {
    return new AuthApiError(t('ভুল ইমেইল বা পাসওয়ার্ড'), { code, status });
  }
  if (
    code === 'missing_token' ||
    code === 'invalid_token' ||
    code === 'token_expired' ||
    code === 'expired_token' ||
    code === 'token_revoked'
  ) {
    return new AuthApiError(t('আপনার সেশন শেষ হয়েছে। আবার লগইন করুন।'), {
      code,
      status,
    });
  }
  if (code === 'validation_error' || status === 400) {
    const firstMessage = fieldErrors?.[0]?.message;
    return new AuthApiError(localizeServerMessage(firstMessage), {
      code: code ?? 'validation_error',
      status,
      fieldErrors,
    });
  }
  if (status === 401) {
    return new AuthApiError(t('ভুল ইমেইল বা পাসওয়ার্ড'), {
      code: code ?? 'invalid_credentials',
      status,
    });
  }
  if (status === 404) {
    return new AuthApiError(t('সার্ভার এখনো প্রস্তুত নয়'), {
      code: code ?? 'not_ready',
      status,
    });
  }
  if (status === 503) {
    return new AuthApiError(
      t('সার্ভার সাময়িকভাবে পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।'),
      { code: code ?? 'service_unavailable', status }
    );
  }
  if (status >= 500) {
    return new AuthApiError(
      t('সার্ভার থেকে সঠিক তথ্য পাওয়া যায়নি। আবার চেষ্টা করুন।'),
      { code: code ?? 'server_error', status }
    );
  }
  return new AuthApiError(localizeServerMessage(payload?.message), {
    code: code ?? 'auth_failed',
    status,
    fieldErrors,
  });
}

export class AuthNotConfiguredError extends AuthApiError {
  constructor() {
    super(t('অ্যাকাউন্ট সেবা এখনো কনফিগার করা হয়নি'), { code: 'not_configured' });
    this.name = 'AuthNotConfiguredError';
  }
}

function ensureConfigured() {
  if (!isAuthConfigured()) {
    throw new AuthNotConfiguredError();
  }
}

function normalizeUser(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = raw.id ?? raw._id ?? null;
  const email = typeof raw.email === 'string' ? raw.email : '';
  const name = typeof raw.name === 'string' && raw.name ? raw.name : '';
  if (id === null && !email) return null;
  return {
    id: id === null || id === undefined ? '' : String(id),
    name,
    email,
  };
}

function extractSession(payload) {
  if (!payload || typeof payload !== 'object') return null;
  const token =
    (typeof payload.token === 'string' && payload.token) ||
    (typeof payload.accessToken === 'string' && payload.accessToken) ||
    null;
  const user = normalizeUser(payload.user ?? payload);
  if (!token || !user) return null;
  return { token, user };
}

async function requestJson(path, { method = 'GET', body, token } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${AUTH_API_BASE_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : null),
        ...(token ? { Authorization: `Bearer ${token}` } : null),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (response.status === 204) return null;

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok) {
      throw toAuthApiError(response.status, payload);
    }
    return payload;
  } catch (error) {
    if (error instanceof AuthApiError) throw error;
    throw new AuthApiError(t('সার্ভারে সংযোগ করা যাচ্ছে না'), {
      code: 'network_error',
      cause: error,
    });
  } finally {
    clearTimeout(timer);
  }
}

const RETRYABLE_CODES = new Set([
  'network_error',
  'service_unavailable',
  'server_error',
]);

/**
 * One retry for transient serverless failures (cold start, brief DB
 * hiccup): the backend was observed returning 500/503 for a few seconds
 * and then succeeding, so an immediate second attempt turns a dead-end
 * "cannot login" into a success. Validation/auth errors never retry.
 */
async function withRetry(fn) {
  try {
    return await fn();
  } catch (error) {
    if (!(error instanceof AuthApiError) || !RETRYABLE_CODES.has(error.code)) {
      throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, 1200));
    return fn();
  }
}

/** Fire-and-forget cold-start warm-up; result is intentionally ignored. */
export async function warmUpAuthBackend() {
  try {
    await fetch(`${AUTH_API_BASE_URL}/health`, {
      headers: { Accept: 'application/json' },
    });
  } catch {
    // Warm-up is best-effort only.
  }
}

export async function registerUser({ name, email, password }) {
  ensureConfigured();
  const payload = await withRetry(() =>
    requestJson('/auth/register', {
      method: 'POST',
      body: { name: String(name).trim(), email: String(email).trim(), password },
    })
  );
  const session = extractSession(payload);
  if (!session) {
    throw new AuthApiError(t('অ্যাকাউন্টে সমস্যা হয়েছে। আবার চেষ্টা করুন।'), {
      code: 'bad_response',
    });
  }
  return session;
}

export async function loginUser({ email, password }) {
  ensureConfigured();
  const payload = await withRetry(() =>
    requestJson('/auth/login', {
      method: 'POST',
      body: { email: String(email).trim(), password },
    })
  );
  const session = extractSession(payload);
  if (!session) {
    throw new AuthApiError(t('অ্যাকাউন্টে সমস্যা হয়েছে। আবার চেষ্টা করুন।'), {
      code: 'bad_response',
    });
  }
  return session;
}

export async function fetchCurrentUser(token) {
  ensureConfigured();
  if (!token) {
    throw new AuthApiError(t('আপনার সেশন শেষ হয়েছে। আবার লগইন করুন।'), {
      code: 'no_token',
      status: 401,
    });
  }
  const payload = await withRetry(() => requestJson('/auth/me', { token }));
  const user = normalizeUser(payload?.user ?? payload);
  if (!user) {
    throw new AuthApiError(t('অ্যাকাউন্টে সমস্যা হয়েছে। আবার চেষ্টা করুন।'), {
      code: 'bad_response',
    });
  }
  return user;
}

/** Best-effort server logout; the caller always clears the local token. */
export async function logoutUser(token) {
  if (!isAuthConfigured() || !token) return;
  try {
    await requestJson('/auth/logout', { method: 'POST', token });
  } catch {
    // Stateless JWT logout is completed by discarding the token locally.
  }
}
