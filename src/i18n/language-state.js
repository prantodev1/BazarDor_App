/**
 * Module-level language state.
 *
 * Kept free of React and React Native imports so pure helpers (formatting,
 * API errors) can read the active language without pulling UI dependencies.
 * `LanguageProvider` is the only writer; it updates this value synchronously
 * before rendering children.
 */

import { DEFAULT_LANGUAGE, normalizeLanguage } from './translations';

let currentLanguage = DEFAULT_LANGUAGE;

export function setCurrentLanguage(language) {
  currentLanguage = normalizeLanguage(language);
  return currentLanguage;
}

export function getCurrentLanguage() {
  return currentLanguage;
}

export function isBengali(language = currentLanguage) {
  return normalizeLanguage(language) === 'bn';
}

export function isEnglish(language = currentLanguage) {
  return normalizeLanguage(language) === 'en';
}
