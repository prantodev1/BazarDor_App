/**
 * Bazar Dor API client.
 *
 * Base URL is verified against the live website:
 *   https://openapi.programming-hero.com/api/bazardor
 *
 * Both endpoints return bare JSON arrays (no `{ data }` wrapper):
 *   GET /categories -> [{ id, slug, nameBn, icon }]
 *   GET /products   -> [{ id, slug, nameBn, category, ... }]
 *
 * Keep this file free of React so it can be tested/reused independently.
 */

import { t } from '@/i18n/translate';
import { formatCount } from '@/lib/format';

export const DEFAULT_API_BASE_URL =
  'https://openapi.programming-hero.com/api/bazardor';

const configuredBaseUrl =
  typeof process !== 'undefined'
    ? process.env?.EXPO_PUBLIC_BAZARDOR_API_URL
    : undefined;

const candidateBaseUrl = configuredBaseUrl?.trim();

// A malformed/relative override would break every request, so only accept an
// absolute HTTP(S) URL and otherwise fall back to the verified live API.
export const API_BASE_URL = (
  candidateBaseUrl && /^https?:\/\//i.test(candidateBaseUrl)
    ? candidateBaseUrl
    : DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

const REQUEST_TIMEOUT_MS = 15000;
const CATALOG_CACHE_TTL_MS = 60 * 1000;

/** Error with a Bengali, user-safe message. */
export class BazarDorApiError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = 'BazarDorApiError';
    this.cause = options.cause;
    this.code = options.code ?? null;
    this.status = options.status ?? null;
  }
}

function createAbortError() {
  const error = new Error('Request aborted');
  error.name = 'AbortError';

  return error;
}

/**
 * Fetch JSON with a timeout that can also be cancelled by the caller.
 * Caller aborts surface as `AbortError` so hooks can ignore them.
 */
async function requestJson(path, { signal, timeoutMs = REQUEST_TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  let timedOut = false;

  const abortFromCaller = () => controller.abort();

  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener('abort', abortFromCaller, { once: true });
    }
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new BazarDorApiError(
        t('সার্ভার থেকে {status} কোড পাওয়া গেছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।', {
          status: formatCount(response.status),
        }),
        { status: response.status }
      );
    }

    try {
      return await response.json();
    } catch (error) {
      throw new BazarDorApiError(
        t('সার্ভার থেকে সঠিক ডেটা পাওয়া যায়নি। আবার চেষ্টা করুন।'),
        { cause: error }
      );
    }
  } catch (error) {
    if (error instanceof BazarDorApiError) {
      throw error;
    }

    if (signal?.aborted) {
      throw createAbortError();
    }

    if (timedOut) {
      throw new BazarDorApiError(
        t(
          'সার্ভারে পৌঁছাতে বেশি সময় লাগছে। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
        ),
        { cause: error }
      );
    }

    throw new BazarDorApiError(
      t(
        'ইন্টারনেট সংযোগ পাওয়া যায়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
      ),
      { cause: error }
    );
  } finally {
    clearTimeout(timer);

    if (signal) {
      signal.removeEventListener('abort', abortFromCaller);
    }
  }
}

function toFiniteNumber(value) {
  const numeric = typeof value === 'number' ? value : Number(value);

  return Number.isFinite(numeric) ? numeric : null;
}

function normalizeCategory(rawCategory) {
  if (!rawCategory || typeof rawCategory !== 'object') {
    return null;
  }

  const slug =
    typeof rawCategory.slug === 'string' && rawCategory.slug
      ? rawCategory.slug
      : typeof rawCategory.id === 'string'
        ? rawCategory.id
        : null;

  const nameBn =
    typeof rawCategory.nameBn === 'string' && rawCategory.nameBn
      ? rawCategory.nameBn
      : null;

  if (!slug || !nameBn) {
    return null;
  }

  return {
    id: rawCategory.id ?? slug,
    slug,
    nameBn,
    icon:
      typeof rawCategory.icon === 'string' && rawCategory.icon
        ? rawCategory.icon
        : '🛒',
  };
}

function normalizeChange(rawChange) {
  if (!rawChange || typeof rawChange !== 'object') {
    return null;
  }

  const direction = rawChange.dir;
  const pct = toFiniteNumber(rawChange.pct);

  if (!['up', 'down', 'flat'].includes(direction) || pct === null) {
    return null;
  }

  return { dir: direction, pct };
}

function normalizeMarkets(rawMarkets) {
  if (!Array.isArray(rawMarkets)) {
    return [];
  }

  return rawMarkets
    .filter(
      (market) =>
        market && typeof market === 'object' && typeof market.market === 'string'
    )
    .map((market) => ({
      market: market.market,
      division: typeof market.division === 'string' ? market.division : '',
      min: toFiniteNumber(market.min),
      max: toFiniteNumber(market.max),
    }));
}

function normalizeProduct(rawProduct) {
  if (!rawProduct || typeof rawProduct !== 'object') {
    return null;
  }

  const id = rawProduct.id ?? rawProduct.slug;

  if (id === null || id === undefined || !rawProduct.nameBn) {
    return null;
  }

  return {
    id,
    slug:
      typeof rawProduct.slug === 'string' && rawProduct.slug
        ? rawProduct.slug
        : String(id),
    nameBn: rawProduct.nameBn,
    category:
      typeof rawProduct.category === 'string' ? rawProduct.category : '',
    categoryNameBn:
      typeof rawProduct.categoryNameBn === 'string'
        ? rawProduct.categoryNameBn
        : '',
    categoryIcon:
      typeof rawProduct.categoryIcon === 'string'
        ? rawProduct.categoryIcon
        : '',
    image:
      typeof rawProduct.image === 'string' && rawProduct.image
        ? rawProduct.image
        : typeof rawProduct.categoryIcon === 'string'
          ? rawProduct.categoryIcon
          : '🛒',
    unit: typeof rawProduct.unit === 'string' ? rawProduct.unit : '',
    today: toFiniteNumber(rawProduct.today),
    yesterday: toFiniteNumber(rawProduct.yesterday),
    lastWeek: toFiniteNumber(rawProduct.lastWeek),
    lastMonth: toFiniteNumber(rawProduct.lastMonth),
    change: normalizeChange(rawProduct.change),
    markets: normalizeMarkets(rawProduct.markets),
  };
}

export async function fetchCategories({ signal } = {}) {
  const payload = await requestJson('/categories', { signal });

  if (!Array.isArray(payload)) {
    throw new BazarDorApiError(
      t('ক্যাটাগরির তথ্য সঠিক ফরম্যাটে পাওয়া যায়নি। আবার চেষ্টা করুন।')
    );
  }

  return payload.map(normalizeCategory).filter(Boolean);
}

function normalizeProductList(payload) {
  if (!Array.isArray(payload)) {
    throw new BazarDorApiError(
      t('পণ্যের তথ্য সঠিক ফরম্যাটে পাওয়া যায়নি। আবার চেষ্টা করুন।')
    );
  }

  return payload.map(normalizeProduct).filter(Boolean);
}

export async function fetchProducts({ signal } = {}) {
  const payload = await requestJson('/products', { signal });

  return normalizeProductList(payload);
}

/**
 * Real category filtering, verified against the live API:
 *   GET /products?category=chal
 *
 * The backend returns an empty array when unknown query parameters are added,
 * so this request intentionally sends `category` and nothing else.
 */
export async function fetchProductsByCategory(category, { signal } = {}) {
  const slug = typeof category === 'string' ? category.trim() : '';

  if (!slug) {
    throw new BazarDorApiError(
      t('ক্যাটাগরির নাম পাওয়া যায়নি। আবার চেষ্টা করুন।')
    );
  }

  const payload = await requestJson(
    `/products?category=${encodeURIComponent(slug)}`,
    { signal }
  );

  return normalizeProductList(payload);
}

/**
 * Single-product endpoint, verified against the live API:
 *   GET /products/1 -> { id, slug, nameBn, ... }
 *   GET /products/999 -> 404 { error: "Not found" }
 */
export async function fetchProductById(id, { signal } = {}) {
  const normalizedId = typeof id === 'string' ? id.trim() : id;

  if (normalizedId === null || normalizedId === undefined || normalizedId === '') {
    throw new BazarDorApiError(t('পণ্যটি পাওয়া যায়নি।'), {
      code: 'not_found',
    });
  }

  try {
    const payload = await requestJson(
      `/products/${encodeURIComponent(String(normalizedId))}`,
      { signal }
    );
    const product = normalizeProduct(payload);

    if (!product) {
      throw new BazarDorApiError(
        t('পণ্যের তথ্য সঠিক ফরম্যাটে পাওয়া যায়নি। আবার চেষ্টা করুন।')
      );
    }

    return product;
  } catch (error) {
    if (error instanceof BazarDorApiError && error.status === 404) {
      throw new BazarDorApiError(t('পণ্যটি পাওয়া যায়নি।'), {
        cause: error,
        code: 'not_found',
      });
    }

    throw error;
  }
}

/**
 * Category metadata for deep links (when navigation did not pass a name):
 *   GET /categories/chal -> { id, slug, nameBn, icon }
 */
export async function fetchCategoryBySlug(slug, { signal } = {}) {
  const normalizedSlug = typeof slug === 'string' ? slug.trim() : slug;

  if (!normalizedSlug) {
    throw new BazarDorApiError(t('ক্যাটাগরিটি পাওয়া যায়নি।'), {
      code: 'not_found',
    });
  }

  try {
    const payload = await requestJson(
      `/categories/${encodeURIComponent(String(normalizedSlug))}`,
      { signal }
    );
    const category = normalizeCategory(payload);

    if (!category) {
      throw new BazarDorApiError(
        t('ক্যাটাগরির তথ্য সঠিক ফরম্যাটে পাওয়া যায়নি। আবার চেষ্টা করুন।')
      );
    }

    return category;
  } catch (error) {
    if (error instanceof BazarDorApiError && error.status === 404) {
      throw new BazarDorApiError(t('ক্যাটাগরিটি পাওয়া যায়নি।'), {
        cause: error,
        code: 'not_found',
      });
    }

    throw error;
  }
}

/**
 * In-memory, short-lived cache for the shared catalog payload.
 *
 * Home and Categories both need the same `/categories` + `/products` pair, so
 * one cache serves both tabs. It prevents duplicate requests when a screen
 * mounts twice (dev fast-refresh / StrictMode), when the user switches tabs, or
 * when they return within a minute. Pull-to-refresh passes `force: true`.
 */
let catalogCache = null;

export async function fetchCatalogData({ signal, force = false } = {}) {
  if (
    !force &&
    catalogCache &&
    Date.now() - catalogCache.cachedAt < CATALOG_CACHE_TTL_MS
  ) {
    return catalogCache.data;
  }

  const [categories, products] = await Promise.all([
    fetchCategories({ signal }),
    fetchProducts({ signal }),
  ]);

  const data = {
    categories,
    products,
    fetchedAt: Date.now(),
  };

  catalogCache = { data, cachedAt: Date.now() };

  return data;
}

/** Test/dev helper: forget the cached catalog payload. */
export function clearCatalogCache() {
  catalogCache = null;
}

/* Phase 04 compatibility aliases. */
export const fetchHomeData = fetchCatalogData;
export const clearHomeDataCache = clearCatalogCache;
