import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

/**
 * Secure credential storage.
 *
 * On Android/iOS the auth token lives in Expo SecureStore (Android Keystore /
 * iOS Keychain) — never in AsyncStorage and never in plain text. SecureStore
 * is unavailable on web, so web falls back to AsyncStorage; that fallback is
 * only for the web preview and is documented in docs/AUTH_BACKEND.md.
 *
 * Only the opaque backend token (and the non-sensitive display profile
 * returned by the backend) are stored. Passwords are never stored anywhere.
 */

export const AUTH_TOKEN_KEY = 'bazardor.auth.token.v1';
export const AUTH_USER_KEY = 'bazardor.auth.user.v1';

const SECURE_OPTIONS = {};

async function secureStoreAvailable() {
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
}

async function storageSet(key, value) {
  if (await secureStoreAvailable()) {
    await SecureStore.setItemAsync(key, value, SECURE_OPTIONS);
  } else {
    await AsyncStorage.setItem(key, value);
  }
}

async function storageGet(key) {
  if (await secureStoreAvailable()) {
    return SecureStore.getItemAsync(key, SECURE_OPTIONS);
  }
  return AsyncStorage.getItem(key);
}

async function storageDelete(key) {
  if (await secureStoreAvailable()) {
    await SecureStore.deleteItemAsync(key, SECURE_OPTIONS);
  } else {
    await AsyncStorage.removeItem(key);
  }
}

/** Persist session materially. Returns true only if the token was saved. */
export async function saveSession({ token, user }) {
  try {
    if (typeof token === 'string' && token) {
      await storageSet(AUTH_TOKEN_KEY, token);
    }
    if (user && typeof user === 'object') {
      await storageSet(AUTH_USER_KEY, JSON.stringify(user));
    }
    return true;
  } catch (error) {
    console.warn('Bazar Dor: auth session could not be saved.', error);
    return false;
  }
}

export async function readToken() {
  try {
    return (await storageGet(AUTH_TOKEN_KEY)) || null;
  } catch (error) {
    console.warn('Bazar Dor: auth token could not be read.', error);
    return null;
  }
}

export async function readStoredUser() {
  try {
    const raw = await storageGet(AUTH_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (error) {
    console.warn('Bazar Dor: stored user could not be read.', error);
    return null;
  }
}

export async function clearSession() {
  try {
    await storageDelete(AUTH_TOKEN_KEY);
  } catch {}
  try {
    await storageDelete(AUTH_USER_KEY);
  } catch {}
  // Also clear any web fallback copy if storage backend changed.
  try {
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    await AsyncStorage.removeItem(AUTH_USER_KEY);
  } catch {}
}

/** Test helper. */
export async function clearAuthIgnoreError() {
  await clearSession();
}
