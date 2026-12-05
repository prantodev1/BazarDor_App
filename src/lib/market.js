/**
 * Pure derivations over the real Bazar Dor API data.
 *
 * Nothing here invents values: every helper only reads fields that the API
 * actually returns (categories, products, markets and change percentages).
 */

/** Number of distinct markets covered by the product list. */
export function getUniqueMarketCount(products) {
  if (!Array.isArray(products)) {
    return 0;
  }

  const names = new Set();

  for (const product of products) {
    if (!Array.isArray(product.markets)) {
      continue;
    }

    for (const market of product.markets) {
      if (market?.market) {
        names.add(market.market);
      }
    }
  }

  return names.size;
}

/**
 * The biggest riser and the biggest faller of the day, based on
 * `product.change.pct`. Returns `null` when the API has no such movement.
 */
export function getTopMovers(products) {
  let riser = null;
  let faller = null;

  if (!Array.isArray(products)) {
    return { riser, faller };
  }

  for (const product of products) {
    const change = product.change;

    if (!change || !Number.isFinite(change.pct)) {
      continue;
    }

    if (change.dir === 'up' && (!riser || change.pct > riser.change.pct)) {
      riser = product;
    }

    if (change.dir === 'down' && (!faller || change.pct < faller.change.pct)) {
      faller = product;
    }
  }

  return { riser, faller };
}

/** `{ chal: 4, dal: 4, ... }` from the real product list. */
export function getCategoryProductCounts(products) {
  const counts = {};

  if (!Array.isArray(products)) {
    return counts;
  }

  for (const product of products) {
    if (!product.category) {
      continue;
    }

    counts[product.category] = (counts[product.category] ?? 0) + 1;
  }

  return counts;
}

/**
 * One real product per category, in the category order returned by the API.
 * This powers the neutral "নিত্যপ্রয়োজনীয় পণ্য" carousel without pretending
 * that the API has popularity data. Remaining slots are filled from the rest
 * of the product list so the carousel is never artificially empty.
 */
export function pickEssentialProducts(products, categories, limit = 8) {
  if (!Array.isArray(products) || limit <= 0) {
    return [];
  }

  const byCategory = new Map();

  for (const product of products) {
    if (!product.category) {
      continue;
    }

    const bucket = byCategory.get(product.category) ?? [];
    bucket.push(product);
    byCategory.set(product.category, bucket);
  }

  const orderedCategoryIds =
    Array.isArray(categories) && categories.length > 0
      ? categories.map((category) => category.slug ?? category.id)
      : [...byCategory.keys()];

  const selected = [];
  const selectedIds = new Set();

  for (const categoryId of orderedCategoryIds) {
    if (selected.length >= limit) {
      break;
    }

    const candidate = (byCategory.get(categoryId) ?? []).find(
      (product) => !selectedIds.has(product.id)
    );

    if (candidate) {
      selected.push(candidate);
      selectedIds.add(candidate.id);
    }
  }

  if (selected.length < limit) {
    for (const product of products) {
      if (selected.length >= limit) {
        break;
      }

      if (!selectedIds.has(product.id)) {
        selected.push(product);
        selectedIds.add(product.id);
      }
    }
  }

  return selected;
}
