/**
 * Pure translation helpers.
 *
 * Kept free of React and React Native so services, formatters and tests can
 * translate without pulling UI or storage dependencies. `LanguageProvider`
 * re-exports these so components keep importing from `@/i18n`.
 */

import { getCurrentLanguage } from './language-state';
import { en, normalizeLanguage } from './translations';

/** Collapse whitespace so multi-line JSX text matches dictionary keys. */
export function normalizeMessage(value) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

function interpolate(text, vars) {
  if (!vars) {
    return text;
  }

  return text.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match
  );
}

/**
 * Translate an exact Bengali source string.
 *
 * Unknown strings (including real product/category names) are returned
 * unchanged, so database content is never auto-translated.
 */
export function translate(language, source, vars) {
  if (source === null || source === undefined) {
    return source;
  }

  if (typeof source !== 'string') {
    return source;
  }

  if (normalizeLanguage(language) === 'bn') {
    return interpolate(source, vars);
  }

  const key = normalizeMessage(source);
  const translated = en[key];

  if (translated === undefined) {
    return interpolate(source, vars);
  }

  return interpolate(translated, vars);
}

/** Module-level translate using the active language (non-React helpers). */
export function t(source, vars) {
  return translate(getCurrentLanguage(), source, vars);
}

/** Localize a single value for display. Non-strings pass through. */
export function localize(value, language = getCurrentLanguage()) {
  return translate(language, value);
}
