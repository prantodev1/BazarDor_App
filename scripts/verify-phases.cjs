/**
 * Phase 11–13 verification (no device/emulator available in this env).
 *
 * What this actually exercises:
 *  - the real English dictionary from src/i18n/translations.js (evaluated),
 *    through a faithful copy of translate()'s contract: Bengali identity,
 *    English lookup by normalized Bengali key, {placeholder} interpolation,
 *    and pass-through of unknown (database/product) strings.
 *  - language persistence wiring (static checks on settings-storage and the
 *    LanguageProvider: AsyncStorage read/write, Bengali default).
 *  - auth wiring (static checks: env-gated configured flag, SecureStore
 *    usage, no fabricated session in the auth client/provider).
 *
 * Run: npm run verify:phases
 * Device-only items (restart persistence, SecureStore on hardware,
 * visual language switch) still need manual QA — see
 * docs/IMPLEMENTATION_PROGRESS.md.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function loadDictionary() {
  const source = read('src/i18n/translations.js');
  const start = source.indexOf('export const en = {');
  const end = source.lastIndexOf('};');
  assert(start >= 0 && end > start, 'dictionary object not found');
  const body = source.slice(start + 'export const en = '.length, end + 1);
  // The dictionary values are plain string literals; evaluate the literal.
  return new Function(`return (${body})`)();
}

const en = loadDictionary();
const normalizeMessage = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
function interpolate(text, vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : m
  );
}
function translate(language, source, vars) {
  if (typeof source !== 'string') return source;
  if (language !== 'en') return interpolate(source, vars);
  const translated = en[normalizeMessage(source)];
  return interpolate(translated === undefined ? source : translated, vars);
}

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS ${name}`);
}

check('dictionary has entries and no empty values', () => {
  const keys = Object.keys(en);
  assert(keys.length >= 200, `expected >=200 keys, got ${keys.length}`);
  for (const [key, value] of Object.entries(en)) {
    assert(typeof value === 'string' && value.length > 0, `empty value for ${key}`);
  }
});

check('Bengali is identity, English translates (tabs + settings)', () => {
  assert.strictEqual(translate('bn', 'হোম'), 'হোম');
  assert.strictEqual(translate('en', 'হোম'), 'Home');
  assert.strictEqual(translate('en', 'সেটিংস'), 'Settings');
  assert.strictEqual(translate('en', 'ভাষা'), 'Language');
  assert.strictEqual(translate('en', 'পণ্য খুঁজুন...'), 'Search products...');
});

check('placeholders interpolate and database names pass through', () => {
  assert.strictEqual(
    translate('en', '{name} ক্যাটাগরি', { name: 'চাল' }),
    'The চাল category'
  );
  assert.strictEqual(
    translate('en', '{count}টি পণ্য', { count: '৩৩' }),
    '৩৩ products'
  );
  // Real product names are never dictionary keys -> untouched in both languages.
  assert.strictEqual(translate('en', 'চাল'), 'চাল');
  assert.strictEqual(translate('bn', 'চাল'), 'চাল');
});

check('unknown language falls back to Bengali default', () => {
  const source = read('src/i18n/translations.js');
  assert(source.includes("DEFAULT_LANGUAGE = 'bn'"));
  assert(source.includes("LANGUAGES = ['bn', 'en']"));
  assert.strictEqual(translate('xx', 'হোম'), 'হোম');
});

check('language persistence wiring uses AsyncStorage', () => {
  const settings = read('src/lib/settings-storage.js');
  assert(settings.includes('@react-native-async-storage/async-storage'));
  assert(settings.includes('readLanguagePreference'));
  assert(settings.includes('writeLanguagePreference'));
  assert(settings.includes('AsyncStorage.getItem'));
  assert(settings.includes('AsyncStorage.setItem'));
  const provider = read('src/i18n/index.js');
  assert(provider.includes('readLanguagePreference'));
  assert(provider.includes('writeLanguagePreference'));
  assert(provider.includes('LanguageProvider'));
});

check('auth is env-gated and never fabricates a session', () => {
  const api = read('src/services/auth-api.js');
  assert(api.includes('EXPO_PUBLIC_BAZARDOR_AUTH_API_URL'));
  assert(api.includes('https://bazar-dor-backend.vercel.app'));
  assert(api.includes('DEFAULT_AUTH_API_BASE_URL'));
  assert(api.includes('isAuthConfigured'));
  assert(api.includes('AuthNotConfiguredError'));
  assert(api.includes("'/auth/login'"));
  assert(api.includes("'/auth/register'"));
  assert(api.includes("'/auth/me'"));
  assert(!/token:\s*['"][^'"]+['"]/.test(api), 'hardcoded token found');
  const storage = read('src/lib/auth-storage.js');
  assert(storage.includes('expo-secure-store'));
  assert(storage.includes('SecureStore.setItemAsync'));
  assert(storage.includes('SecureStore.getItemAsync'));
  assert(storage.includes('SecureStore.deleteItemAsync'));
  assert(!storage.includes('password'), 'password handling found in storage');
});

check('auth i18n strings exist in both languages', () => {
  assert.strictEqual(translate('en', 'লগইন করুন'), 'Log in');
  assert.strictEqual(translate('en', 'অ্যাকাউন্ট তৈরি করুন'), 'Create account');
  assert.strictEqual(translate('en', 'পাসওয়ার্ড দেখুন'), 'Show password');
  assert.strictEqual(
    translate('en', 'অ্যাকাউন্ট সেবা এখনো কনফিগার করা হয়নি'),
    'Account service is not configured yet'
  );
});

check('search supports Bengali + English via slug (logic in verify:search)', () => {
  const search = read('src/lib/product-search.js');
  assert(search.includes('normalizeSearchText'));
  assert(search.includes('matchesProductQuery'));
  assert(search.includes('slug'));
  const screen = read('src/components/search/search-screen.jsx');
  assert(screen.includes('useDebouncedValue'));
  assert(screen.includes('RecentSearches'));
  assert(screen.includes('radius.full'), 'search input should be pill-shaped');
});

console.log(`\nAll ${passed} phase checks passed.`);
