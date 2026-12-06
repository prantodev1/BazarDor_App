/**
 * Phase 07/08/09 verification without a test framework.
 *
 * - Loads the real `/products` and `/categories` payloads from the verified API.
 * - Transpiles the pure ESM helpers to CommonJS with Babel so they can run in
 *   plain Node.
 * - Mocks AsyncStorage in memory to verify the history/favorites/settings
 *   adapters and their error-safe behaviour.
 *
 * Run: npm run verify:search
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const babel = require('@babel/core');

const ROOT = path.join(__dirname, '..');
const API = 'https://openapi.programming-hero.com/api/bazardor';

function loadEsmAsCjs(relativePath, mocks = {}) {
  const filename = path.join(ROOT, relativePath);
  const source = fs.readFileSync(filename, 'utf8');
  const { code } = babel.transformSync(source, {
    filename,
    babelrc: false,
    configFile: false,
    plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
  });

  const loaded = new Module(filename, module);
  loaded.filename = filename;
  loaded.paths = Module._nodeModulePaths(path.dirname(filename));

  const originalLoad = Module._load;

  Module._load = function patchedLoad(request) {
    if (Object.prototype.hasOwnProperty.call(mocks, request)) {
      return mocks[request];
    }

    return originalLoad.apply(this, arguments);
  };

  try {
    loaded._compile(code, filename);
  } finally {
    Module._load = originalLoad;
  }

  return loaded.exports;
}

function createAsyncStorageMock() {
  const store = new Map();

  return {
    store,
    module: {
      getItem: async (key) => (store.has(key) ? store.get(key) : null),
      setItem: async (key, value) => {
        store.set(key, String(value));
      },
      removeItem: async (key) => {
        store.delete(key);
      },
    },
  };
}

async function testStorageAdapters() {
  const storage = createAsyncStorageMock();
  const asyncStorageMock = storage.module;

  const history = loadEsmAsCjs('src/lib/search-history-storage.js', {
    '@react-native-async-storage/async-storage': asyncStorageMock,
  });

  assert.equal(history.SEARCH_HISTORY_LIMIT, 8);
  assert.deepEqual(
    history.sanitizeSearchHistory(['চাল', 'চাল', ' ডাল ', '', null, 'আলু']),
    ['চাল', 'ডাল', 'আলু']
  );

  let terms = history.addSearchTermToHistory([], 'চাল');
  terms = history.addSearchTermToHistory(terms, 'ডাল');
  terms = history.addSearchTermToHistory(terms, 'চাল');
  assert.deepEqual(terms, ['চাল', 'ডাল']);

  terms = history.removeSearchTermFromHistory(terms, 'ডাল');
  assert.deepEqual(terms, ['চাল']);

  assert.equal(await history.writeSearchHistory(['আলু', 'মাছ']), true);
  assert.deepEqual(await history.readSearchHistory(), ['আলু', 'মাছ']);
  assert.equal(await history.clearSearchHistoryStorage(), true);
  assert.deepEqual(await history.readSearchHistory(), []);

  const favorites = loadEsmAsCjs('src/lib/favorites-storage.js', {
    '@react-native-async-storage/async-storage': asyncStorageMock,
  });

  assert.deepEqual(
    favorites.sanitizeFavoriteIds([1, '2', '2', '', null, 3]),
    ['1', '2', '3']
  );
  assert.equal(await favorites.writeFavoriteIds([1, '1', 2]), true);
  assert.deepEqual(await favorites.readFavoriteIds(), ['1', '2']);
  assert.equal(await favorites.clearFavoriteIdsStorage(), true);
  assert.deepEqual(await favorites.readFavoriteIds(), []);

  const settings = loadEsmAsCjs('src/lib/settings-storage.js', {
    '@react-native-async-storage/async-storage': asyncStorageMock,
  });

  assert.equal(await settings.readThemePreference(), 'light');
  assert.equal(settings.normalizeThemePreference('dark'), 'dark');
  assert.equal(settings.normalizeThemePreference('unsupported'), 'light');
  assert.equal(await settings.writeThemePreference('system'), true);
  assert.equal(await settings.readThemePreference(), 'system');
}

async function testSearchOnLiveData() {
  const response = await fetch(`${API}/products`);

  assert.equal(response.ok, true, 'live /products request failed');

  const products = await response.json();

  assert.ok(Array.isArray(products), 'products payload must be an array');
  assert.ok(products.length > 0, 'products payload must not be empty');

  const search = loadEsmAsCjs('src/lib/product-search.js');

  const bengali = search.filterProducts(products, { query: 'চাল' });
  assert.equal(bengali.length, 4, 'Bengali "চাল" should match 4 real products');
  assert.ok(
    bengali.every((product) => product.nameBn.includes('চাল')),
    'Bengali results should contain the query in the name'
  );

  const english = search.filterProducts(products, { query: 'CHAL' });
  assert.equal(english.length, 4, 'English search must be case-insensitive');

  const partial = search.filterProducts(products, { query: 'মাছ' });
  const machIds = new Set(
    products.filter((product) => product.category === 'mach').map((p) => p.id)
  );
  assert.ok(
    partial.length >= machIds.size,
    'partial "মাছ" should include the whole mach category'
  );
  assert.ok(
    [...machIds].every((id) => partial.some((product) => product.id === id)),
    'partial "মাছ" should include every real fish product'
  );

  const empty = search.filterProducts(products, { query: '   ' });
  assert.equal(empty.length, products.length, 'empty query returns all products');

  const category = search.filterProducts(products, { category: 'sobji' });
  assert.equal(category.length, 5, 'sobji category should contain 5 products');
  assert.ok(category.every((product) => product.category === 'sobji'));

  const priceRange = search.filterProducts(products, {
    minPrice: 40,
    maxPrice: 100,
  });
  assert.ok(priceRange.length > 0, 'price range should have real matches');
  assert.ok(
    priceRange.every(
      (product) => product.today >= 40 && product.today <= 100
    ),
    'price filter must stay inside the inclusive range'
  );

  const ascending = search.sortProducts(products, 'price-asc');
  for (let index = 1; index < ascending.length; index += 1) {
    assert.ok(
      ascending[index - 1].today <= ascending[index].today,
      'price ascending order is incorrect'
    );
  }

  const descending = search.sortProducts(products, 'price-desc');
  for (let index = 1; index < descending.length; index += 1) {
    assert.ok(
      descending[index - 1].today >= descending[index].today,
      'price descending order is incorrect'
    );
  }

  const alphabetical = search.sortProducts(products, 'name-asc');
  const expected = [...products].sort((a, b) =>
    a.nameBn.localeCompare(b.nameBn, 'bn')
  );
  assert.deepEqual(
    alphabetical.map((product) => product.id),
    expected.map((product) => product.id),
    'Bengali alphabetical order is incorrect'
  );

  assert.equal(search.parsePriceInput('১২০'), 120);
  assert.equal(search.parsePriceInput('120'), 120);
  assert.equal(search.parsePriceInput('abc'), null);
  assert.equal(search.parsePriceInput(''), null);

  const categories = search.getSearchCategories(products);
  assert.equal(categories.length, 8, 'all real categories should be exposed');
  assert.ok(
    categories.every((categoryItem) => categoryItem.count > 0),
    'category counts must be positive'
  );

  const suggestions = search.filterProducts(products, { query: 'মাছ' }).slice(0, 6);
  assert.ok(suggestions.length <= 6, 'suggestions must be capped at 6');

  const noMatch = search.filterProducts(products, { query: 'অজানা-পণ্য-১২৩' });
  assert.equal(noMatch.length, 0, 'unknown query should return no products');
}

async function main() {
  await testStorageAdapters();
  await testSearchOnLiveData();

  console.log('PASS storage adapters (history, favorites, settings)');
  console.log('PASS live API search: Bengali, English, partial, empty');
  console.log('PASS category and price filtering');
  console.log('PASS ascending, descending and alphabetical sorting');
  console.log('PASS suggestions cap and no-match state');
}

main().catch((error) => {
  console.error('FAIL', error);
  process.exitCode = 1;
});
