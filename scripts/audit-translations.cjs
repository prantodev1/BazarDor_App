/**
 * Dev-only i18n audit: every Bengali string passed to `t()` must have an
 * English entry in `src/i18n/translations.js`.
 *
 * Run:  node scripts/audit-translations.cjs   (or `npm run verify:i18n`)
 * Exits non-zero when a `t('...')` string is missing from the dictionary,
 * when a dictionary key is duplicated, or when a key looks corrupted
 * (starts with a Latin fragment such as `name}` — the bug that broke
 * Phase 11's first dictionary pass).
 *
 * Note: product/category names from the API are never passed through this
 * contract as dictionary keys; `AppText`/`AppButton` localize only exact
 * matches, so unknown (database) strings pass through untouched.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const TRANSLATIONS = path.join(SRC, 'i18n', 'translations.js');
const BENGALI = /[\u0980-\u09FF]/;

function normalize(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function readDictionaryKeys(source) {
  const start = source.indexOf('export const en = {');
  const body = source.slice(start);
  const keys = [];
  const re = /^\s*'((?:[^'\\]|\\.)*)'\s*:/gm;
  let match;
  while ((match = re.exec(body)) !== null) {
    keys.push(normalize(match[1].replace(/\\'/g, "'").replace(/\\"/g, '"')));
  }
  return keys;
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
    } else if (/\.(js|jsx|ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function extractTStrings(file) {
  const source = fs.readFileSync(file, 'utf8');
  const found = new Set();
  const patterns = [
    /\bt\(\s*'((?:[^'\\]|\\.)*)'/g,
    /\bt\(\s*"((?:[^"\\]|\\.)*)"/g,
  ];
  for (const re of patterns) {
    let match;
    while ((match = re.exec(source)) !== null) {
      const value = normalize(match[1].replace(/\\'/g, "'").replace(/\\"/g, '"'));
      if (value && BENGALI.test(value)) {
        found.add(value);
      }
    }
  }
  return found;
}

const dictionarySource = fs.readFileSync(TRANSLATIONS, 'utf8');
const keys = readDictionaryKeys(dictionarySource);
const keySet = new Set(keys);
const failures = [];

// Duplicate keys silently overwrite in a JS object — treat as an error.
const seen = new Set();
for (const key of keys) {
  if (seen.has(key)) failures.push(`Duplicate dictionary key: ${JSON.stringify(key)}`);
  seen.add(key);
}

// Corrupted keys from the earlier automated edit started with a Latin
// placeholder fragment such as "name}" / "count}" / "price}".
for (const key of keys) {
  if (/^[a-z]+}/i.test(key)) {
    failures.push(`Suspicious dictionary key (placeholder fragment): ${JSON.stringify(key)}`);
  }
}

const used = new Map();
for (const file of walk(SRC)) {
  if (file === TRANSLATIONS) continue;
  for (const value of extractTStrings(file)) {
    if (!used.has(value)) used.set(value, new Set());
    used.get(value).add(path.relative(ROOT, file));
  }
}

for (const [value, files] of [...used.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  if (!keySet.has(value)) {
    failures.push(`Missing English entry for ${JSON.stringify(value)} in ${[...files].join(', ')}`);
  }
}

if (failures.length > 0) {
  console.error(`i18n audit FAILED (${failures.length} problem(s), ${used.size} t() strings, ${keys.length} keys):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`i18n audit passed: ${used.size} t() strings, ${keys.length} dictionary keys, 0 missing.`);
