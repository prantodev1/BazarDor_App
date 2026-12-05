/**
 * Pure search, filtering and sorting helpers for the real Bazar Dor products.
 *
 * The API has no search endpoint (verified: `?search=`, `?q=` and `?query=`
 * all return `[]`), so the Search screen loads the real `/products` payload
 * once and filters it locally. Nothing here invents product data.
 */

export const SORT_OPTIONS = [
  { key: 'relevance', label: 'প্রাসঙ্গিক' },
  { key: 'price-asc', label: 'দাম: কম → বেশি' },
  { key: 'price-desc', label: 'দাম: বেশি → কম' },
  { key: 'name-asc', label: 'নাম (ক → হ)' },
];

const BENGALI_DIGIT_MAP = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

/** Lowercase, collapse whitespace and turn slug hyphens into spaces. */
export function normalizeSearchText(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Everything searchable about a product.
 *
 * `nameBn` is the real Bengali name. The API has no English name field, but
 * every product has an English transliterated `slug` (for example
 * `sorno-machi-chal`), which is what English search matches.
 */
function getProductHaystack(product) {
  return normalizeSearchText(
    [
      product?.nameBn,
      product?.slug,
      product?.category,
      product?.categoryNameBn,
    ]
      .filter(Boolean)
      .join(' ')
  );
}

/** Partial, case-insensitive, token-based match against real product fields. */
export function matchesProductQuery(product, normalizedQuery) {
  if (!normalizedQuery) {
    return true;
  }

  const haystack = getProductHaystack(product);

  if (!haystack) {
    return false;
  }

  return normalizedQuery
    .split(' ')
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

/** `"১২০"` or `"120"` -> 120; invalid/empty input -> null. */
export function parsePriceInput(value) {
  const text = String(value ?? '').trim();

  if (!text) {
    return null;
  }

  const ascii = text
    .replace(/[০-৯]/g, (digit) => BENGALI_DIGIT_MAP[digit])
    .replace(/,/g, '');

  const numeric = Number(ascii);

  return Number.isFinite(numeric) && numeric >= 0 ? numeric : null;
}

function priceOf(product) {
  return typeof product?.today === 'number' ? product.today : null;
}

/**
 * Filter real products by text, category and an inclusive price range.
 * Missing prices are excluded only when a price bound is active.
 */
export function filterProducts(
  products,
  { query = '', category = 'all', minPrice = null, maxPrice = null } = {}
) {
  if (!Array.isArray(products)) {
    return [];
  }

  const normalizedQuery = normalizeSearchText(query);

  return products.filter((product) => {
    if (!matchesProductQuery(product, normalizedQuery)) {
      return false;
    }

    if (category && category !== 'all' && product.category !== category) {
      return false;
    }

    if (minPrice !== null || maxPrice !== null) {
      const price = priceOf(product);

      if (price === null) {
        return false;
      }

      if (minPrice !== null && price < minPrice) {
        return false;
      }

      if (maxPrice !== null && price > maxPrice) {
        return false;
      }
    }

    return true;
  });
}

function compareBengaliNames(a, b) {
  try {
    return a.nameBn.localeCompare(b.nameBn, 'bn');
  } catch {
    if (a.nameBn === b.nameBn) {
      return 0;
    }

    return a.nameBn < b.nameBn ? -1 : 1;
  }
}

/**
 * Sort a copy of the product list. Products without a price stay at the end
 * for both price directions so a missing value never looks cheapest.
 */
export function sortProducts(products, sortKey) {
  const list = Array.isArray(products) ? [...products] : [];

  if (sortKey === 'price-asc' || sortKey === 'price-desc') {
    const direction = sortKey === 'price-asc' ? 1 : -1;

    return list.sort((a, b) => {
      const priceA = priceOf(a);
      const priceB = priceOf(b);

      if (priceA === null && priceB === null) {
        return compareBengaliNames(a, b);
      }

      if (priceA === null) {
        return 1;
      }

      if (priceB === null) {
        return -1;
      }

      return (priceA - priceB) * direction;
    });
  }

  if (sortKey === 'name-asc') {
    return list.sort(compareBengaliNames);
  }

  return list;
}

/** Real categories in the order the API returns them, with counts. */
export function getSearchCategories(products) {
  if (!Array.isArray(products)) {
    return [];
  }

  const bySlug = new Map();

  for (const product of products) {
    if (!product.category) {
      continue;
    }

    const existing = bySlug.get(product.category);

    if (existing) {
      existing.count += 1;
      continue;
    }

    bySlug.set(product.category, {
      slug: product.category,
      nameBn: product.categoryNameBn || product.category,
      icon: product.categoryIcon || '🛒',
      count: 1,
    });
  }

  return [...bySlug.values()];
}
