import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Local app preferences.
 *
 * Theme and language are stored together in one JSON object so both survive a
 * restart without one overwriting the other. Every storage failure is swallowed
 * so a broken storage backend never blocks the app from starting.
 */
export const SETTINGS_KEY = 'bazardor:settings:v1';

export const THEME_PREFERENCES = ['light', 'dark', 'system'];

export const DEFAULT_THEME_PREFERENCE = 'light';

export const LANGUAGE_PREFERENCES = ['bn', 'en'];

export const DEFAULT_LANGUAGE_PREFERENCE = 'bn';

export function normalizeThemePreference(value) {
  return THEME_PREFERENCES.includes(value) ? value : DEFAULT_THEME_PREFERENCE;
}

export function normalizeLanguagePreference(value) {
  return LANGUAGE_PREFERENCES.includes(value) ? value : DEFAULT_LANGUAGE_PREFERENCE;
}

async function readRawSettings() {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);

    if (!raw) {
      return {};
    }

    const parsed = JSON.parse(raw);

    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (error) {
    console.warn('Bazar Dor: settings could not be read.', error);
    return {};
  }
}

async function mergeSettings(patch) {
  try {
    const current = await readRawSettings();

    await AsyncStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ ...current, ...patch })
    );

    return true;
  } catch (error) {
    console.warn('Bazar Dor: settings could not be saved.', error);
    return false;
  }
}

export async function readThemePreference() {
  const settings = await readRawSettings();

  return normalizeThemePreference(settings?.themePreference);
}

export async function writeThemePreference(themePreference) {
  return mergeSettings({
    themePreference: normalizeThemePreference(themePreference),
  });
}

export async function readLanguagePreference() {
  const settings = await readRawSettings();

  return normalizeLanguagePreference(settings?.language);
}

export async function writeLanguagePreference(language) {
  return mergeSettings({
    language: normalizeLanguagePreference(language),
  });
}
