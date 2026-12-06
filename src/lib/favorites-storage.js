import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Local Favorites persistence.
 *
 * Only unique product IDs are stored. Product details always come from the
 * live API, which keeps saved favorites correct when prices change and avoids
 * storing stale catalogue data on the device.
 */
export const FAVORITES_KEY = 'bazardor:favorites:v1';
export const FAVORITES_LIMIT = 200;

function normalizeId(value) {
  if (value === null || value === undefined) {
    return '';
  }

  return String(value).trim();
}

/** Keep unique, non-empty string IDs in their original (newest-first) order. */
export function sanitizeFavoriteIds(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  const seen = new Set();
  const ids = [];

  for (const item of value) {
    const id = normalizeId(item);

    if (!id || seen.has(id)) {
      continue;
    }

    seen.add(id);
    ids.push(id);

    if (ids.length >= FAVORITES_LIMIT) {
      break;
    }
  }

  return ids;
}

export async function readFavoriteIds() {
  try {
    const raw = await AsyncStorage.getItem(FAVORITES_KEY);

    if (!raw) {
      return [];
    }

    return sanitizeFavoriteIds(JSON.parse(raw));
  } catch (error) {
    console.warn('Bazar Dor: favorites could not be read.', error);
    return [];
  }
}

export async function writeFavoriteIds(ids) {
  try {
    await AsyncStorage.setItem(
      FAVORITES_KEY,
      JSON.stringify(sanitizeFavoriteIds(ids))
    );
    return true;
  } catch (error) {
    console.warn('Bazar Dor: favorites could not be saved.', error);
    return false;
  }
}

export async function clearFavoriteIdsStorage() {
  try {
    await AsyncStorage.removeItem(FAVORITES_KEY);
    return true;
  } catch (error) {
    console.warn('Bazar Dor: favorites could not be cleared.', error);
    return false;
  }
}
