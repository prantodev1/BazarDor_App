/**
 * Dev-only audit: report Bengali UI strings that have no English entry.
 *
 * It scans src/ for Bengali string literals (single, double, backtick and JSX
 * text) and compares them with the keys of the `en` dictionary in
 * `src/i18n/translations.js`. It is not a build step; run it manually:
 *   node scripts/audit-translations.cjs
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const TRANSLATIONS = path.join(SRC, 'i18n', 'translations.js');

const BENGALI = /[\u0980-\u09FF]/;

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

function readDictionaryKeys() {
  const source = fs.readFileSync(TRANSLATIONS, 'utf8');
  const start = source.indexOf('export const en = {');
  const end = source.lastIndexOf('};');
  const body = source.slice(start, end);
  const keys = new Set();
  const re = /^\s*'((?:[^'\\]|\\.)*)'\s*:/gm;
  let match;
  while ((match = re.exec(body))) {
    keys.add(match[1].replace(/\\'/g, "'").replace(/\s+/g, ' ').trim());
  }
  return keys;
}

function normalize(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function extractStrings(file) {
  const source = fs.readFileSync(file, 'utf8');
  const found = [];
  const patterns = [
    /'((?:[^'\\\n]|\\.)*)'/g,
    /"((?:[^"\\\n]|\\.)*)"/g,
    /`((?:[^`\\]|\\.)*)`/g,
    />([^<>{}\n]+)</g,
    /accessibilityLabel=\{?`([^`]+)`\}?/g,
    /label=\{?`([^`]+)`\}?/g,
    /title=\{?`([^`]+)`\}?/g,
  ];
  for (const re of patterns) {
    let match;
    while ((match = re.exec(source))) {
      const value = match[1];
      if (value && BENGALI.test(value)) {
        found.push(value);
      }
    }
  }
  return found;
}

const keys = readDictionaryKeys();
const missing = new Map();

for (const file of walk(SRC)) {
  if (file === TRANSLATIONS) continue;
  for (const raw of extractStrings(file)) {
    // Skip strings that are pure data placeholders or interpolations only.
    const value = normalize(raw
      .replace(/\$\{[^}]*\}/g, '{value}')
      .replace(/\{[^}]*\}/g, '{value}'));
    if (!BENGALI.test(value)) continue;
    if (keys.has(normalize(raw))) continue;
    if (!missing.has(value)) {
      missing.set(value, new Set());
    }
    missing.get(value).add(path.relative(ROOT, file));
  }
}

const output = [...missing.entries()]
  .sort((a, b) => a[0].localeCompare(b[0]))
  .map(([value, files]) => `${value}\n    ${[...files].join('\n    ')}`);

console.log(output.join('\n\n'));
console.log(`\n${missing.size} candidate strings without an exact English key.`);
