import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Local recent-search persistence.
 *
 * The key is versioned so a future search redesign can ignore old entries.
 * Every storage failure is swallowed (with a development warning) so a broken
 * storage backend never blocks searching.
 */
export const SEARCH_HISTORY_KEY = 'bazardor:search-history:v1';
export const SEARCH_HISTORY_LIMIT = 8;

function sanitizeTerm(value) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Keep only non-empty strings, newest first, capped at the history limit. */
export function sanitizeSearchHistory(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  const seen = new Set();
  const terms = [];

  for (const item of value) {
    const term = sanitizeTerm(item);

    if (!term) {
      continue;
    }

    const key = term.toLowerCase();

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    terms.push(term);

    if (terms.length >= SEARCH_HISTORY_LIMIT) {
      break;
    }
  }

  return terms;
}

/** Put `term` at the front, remove duplicates and enforce the limit. */
export function addSearchTermToHistory(history, term) {
  const normalized = sanitizeTerm(term);

  if (!normalized) {
    return sanitizeSearchHistory(history);
  }

  const withoutDuplicate = sanitizeSearchHistory(history).filter(
    (item) => item.toLowerCase() !== normalized.toLowerCase()
  );

  return sanitizeSearchHistory([normalized, ...withoutDuplicate]);
}

export function removeSearchTermFromHistory(history, term) {
  const normalized = sanitizeTerm(term).toLowerCase();

  return sanitizeSearchHistory(history).filter(
    (item) => item.toLowerCase() !== normalized
  );
}

export async function readSearchHistory() {
  try {
    const raw = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);

    if (!raw) {
      return [];
    }

    return sanitizeSearchHistory(JSON.parse(raw));
  } catch (error) {
    console.warn('Bazar Dor: search history could not be read.', error);
    return [];
  }
}

export async function writeSearchHistory(history) {
  try {
    await AsyncStorage.setItem(
      SEARCH_HISTORY_KEY,
      JSON.stringify(sanitizeSearchHistory(history))
    );
    return true;
  } catch (error) {
    console.warn('Bazar Dor: search history could not be saved.', error);
    return false;
  }
}

export async function clearSearchHistoryStorage() {
  try {
    await AsyncStorage.removeItem(SEARCH_HISTORY_KEY);
    return true;
  } catch (error) {
    console.warn('Bazar Dor: search history could not be cleared.', error);
    return false;
  }
}
