import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/navigation/screen-header';
import { ProductErrorState } from '@/components/products/product-status';
import { AppButton, AppCard, AppInput, AppText, LoadingIndicator } from '@/components/ui';
import { useCatalogData } from '@/hooks/use-catalog-data';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useSearchHistory } from '@/hooks/use-search-history';
import { useTranslation } from '@/i18n';
import { formatCount, formatPrice } from '@/lib/format';
import {
  filterProducts,
  getSearchCategories,
  normalizeSearchText,
  parsePriceInput,
  SORT_OPTIONS,
  sortProducts,
} from '@/lib/product-search';
import { useAppTheme } from '@/providers/ThemeProvider';

import { RecentSearches } from './recent-searches';
import { SearchFilterSheet } from './search-filter-sheet';
import { SearchEmptyState, SearchResults } from './search-results';
import { SearchSuggestionRow } from './search-suggestion-row';
import { SortSheet } from './sort-sheet';

const EMPTY_FILTERS = { category: 'all', min: '', max: '' };

/**
 * Phase 07 Search screen.
 *
 * The API has no search endpoint (verified: `?search=`, `?q=` and `?query=`
 * return an empty array), so the real `/products` payload is loaded once by the
 * shared catalogue cache and filtered locally. Typing is debounced; no request
 * is made per keystroke. Filters, sorting and recent searches are all backed by
 * real product fields or device storage.
 */
export function SearchScreen({ initialQuery = '' }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { status, products, error, retry } = useCatalogData();
  const { history, addTerm, removeTerm, clearAll } = useSearchHistory();

  const [query, setQuery] = useState(() => String(initialQuery ?? ''));
  const [committedQuery, setCommittedQuery] = useState(() =>
    String(initialQuery ?? '').trim()
  );
  const [hasSearched, setHasSearched] = useState(
    () => String(initialQuery ?? '').trim().length > 0
  );
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sortKey, setSortKey] = useState('relevance');
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  // A home-screen search arrives as a route param. Persist it once so it shows
  // up in recent searches on the next visit.
  useEffect(() => {
    const clean = String(initialQuery ?? '').trim();

    if (clean) {
      addTerm(clean);
    }
  }, [initialQuery, addTerm]);

  const debouncedQuery = useDebouncedValue(query, 220);
  const trimmedQuery = query.trim();
  const normalizedInput = normalizeSearchText(query);
  const normalizedCommitted = normalizeSearchText(committedQuery);
  const isTyping =
    normalizedInput.length > 0 &&
    (!hasSearched || normalizedInput !== normalizedCommitted);

  const categories = useMemo(() => getSearchCategories(products), [products]);

  const suggestionMatches = useMemo(
    () => filterProducts(products, { query: debouncedQuery }),
    [products, debouncedQuery]
  );

  const suggestions = useMemo(
    () => suggestionMatches.slice(0, 6),
    [suggestionMatches]
  );

  const minPrice = parsePriceInput(filters.min);
  const maxPrice = parsePriceInput(filters.max);
  const hasPriceFilter = Boolean(
    String(filters.min).trim() || String(filters.max).trim()
  );
  const activeFilterCount =
    (filters.category !== 'all' ? 1 : 0) +
    (String(filters.min).trim() ? 1 : 0) +
    (String(filters.max).trim() ? 1 : 0);

  const results = useMemo(
    () =>
      sortProducts(
        filterProducts(products, {
          query: committedQuery,
          category: filters.category,
          minPrice,
          maxPrice,
        }),
        sortKey
      ),
    [products, committedQuery, filters.category, minPrice, maxPrice, sortKey]
  );

  const sortLabel =
    SORT_OPTIONS.find((option) => option.key === sortKey)?.label ??
    'প্রাসঙ্গিক';

  const priceFilterLabel = useMemo(() => {
    const minLabel = minPrice !== null ? formatPrice(minPrice) : null;
    const maxLabel = maxPrice !== null ? formatPrice(maxPrice) : null;

    if (minLabel && maxLabel) {
      return `${minLabel} – ${maxLabel}`;
    }

    if (minLabel) {
      return t('{price} থেকে', { price: minLabel });
    }

    if (maxLabel) {
      return t('{price} পর্যন্ত', { price: maxLabel });
    }

    return '';
  }, [minPrice, maxPrice, t]);

  const commitSearch = useCallback(
    (term) => {
      const clean = String(term ?? '').trim();

      setQuery(clean);
      setCommittedQuery(clean);
      setHasSearched(true);

      if (clean) {
        addTerm(clean);
      }

      Keyboard.dismiss();
    },
    [addTerm]
  );

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  }, [router]);

  const handleClear = useCallback(() => {
    setQuery('');
    setCommittedQuery('');
    setHasSearched(false);
  }, []);

  const handleSelectRecent = useCallback(
    (term) => {
      commitSearch(term);
    },
    [commitSearch]
  );

  const handleCategorySelect = useCallback(
    (slug) => {
      setFilters((current) => ({ ...current, category: slug }));
      commitSearch(query);
    },
    [commitSearch, query]
  );

  const handleApplyFilters = useCallback(
    (next) => {
      setFilters(next);
      setFilterOpen(false);
      commitSearch(query);
    },
    [commitSearch, query]
  );

  const handleResetFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    setFilterOpen(false);
  }, []);

  const handleClearPriceFilter = useCallback(() => {
    setFilters((current) => ({ ...current, min: '', max: '' }));
  }, []);

  const handleSortSelect = useCallback(
    (key) => {
      setSortKey(key);
      setSortOpen(false);

      if (!hasSearched || isTyping) {
        commitSearch(query);
      }
    },
    [commitSearch, hasSearched, isTyping, query]
  );

  const handleShowAllProducts = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    commitSearch('');
  }, [commitSearch]);

  const handleOpenProduct = useCallback(
    (product) => {
      if (!product || product.id === null || product.id === undefined) {
        return;
      }

      if (trimmedQuery) {
        addTerm(trimmedQuery);
      }

      router.push({
        pathname: '/product/[id]',
        params: { id: String(product.id) },
      });
    },
    [addTerm, router, trimmedQuery]
  );

  const bottomInset = insets.bottom + theme.spacing.lg;

  const searchInput = (
    <View style={{ paddingHorizontal: theme.layout.screenPadding }}>
      <AppInput
        value={query}
        onChangeText={(value) => {
          setQuery(value);

          if (!value.trim()) {
            setCommittedQuery('');
            setHasSearched(false);
          }
        }}
        placeholder={t('পণ্য খুঁজুন...')}
        accessibilityLabel={t('পণ্য খুঁজুন')}
        autoFocus={!String(initialQuery ?? '').trim()}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={() => commitSearch(query)}
        blurOnSubmit={false}
        leftIcon={
          <Text
            allowFontScaling={false}
            accessible={false}
            importantForAccessibility="no"
            style={styles.searchIcon}>
            🔍
          </Text>
        }
        rightIcon={
          query ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('সার্চ মুছুন')}
              onPress={handleClear}
              hitSlop={10}
              style={({ pressed }) => [
                styles.clearButton,
                {
                  backgroundColor: theme.colors.surfaceSecondary,
                  borderRadius: theme.radius.full,
                  opacity: pressed ? 0.65 : 1,
                },
              ]}>
              <Text
                allowFontScaling={false}
                style={[styles.clearIcon, { color: theme.colors.textSecondary }]}>
                ✕
              </Text>
            </Pressable>
          ) : null
        }
        inputStyle={styles.input}
        fieldStyle={{ borderRadius: theme.radius.full }}
      />
    </View>
  );

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title={t('পণ্য খুঁজুন')} onBack={handleBack} />

      {searchInput}

      {status === 'success' && categories.length > 0 ? (
        <CategoryStrip
          categories={categories}
          selected={filters.category}
          onSelect={handleCategorySelect}
        />
      ) : null}

      {status === 'success' ? (
        <SearchToolbar
          activeFilterCount={activeFilterCount}
          sortLabel={sortLabel}
          hasPriceFilter={hasPriceFilter}
          priceFilterLabel={priceFilterLabel}
          onOpenFilters={() => setFilterOpen(true)}
          onOpenSort={() => setSortOpen(true)}
          onClearPrice={handleClearPriceFilter}
        />
      ) : null}

      {status === 'loading' ? (
        <LoadingIndicator fullScreen label={t('পণ্য লোড হচ্ছে...')} />
      ) : status === 'error' ? (
        <ProductErrorState message={error} onRetry={retry} />
      ) : isTyping ? (
        <SuggestionList
          query={trimmedQuery}
          suggestions={suggestions}
          total={suggestionMatches.length}
          bottomInset={bottomInset}
          onSelect={handleOpenProduct}
          onShowAll={() => commitSearch(query)}
          onShowAllProducts={handleShowAllProducts}
        />
      ) : hasSearched ? (
        <>
          <ResultSummary
            query={committedQuery}
            count={results.length}
            hasPriceFilter={hasPriceFilter}
            priceFilterLabel={priceFilterLabel}
            onClearPrice={handleClearPriceFilter}
          />

          {results.length === 0 ? (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: bottomInset }}>
              <SearchEmptyState
                query={committedQuery}
                hasFilters={activeFilterCount > 0}
                onResetFilters={handleResetFilters}
                onShowAll={handleShowAllProducts}
              />
            </ScrollView>
          ) : (
            <SearchResults
              results={results}
              onSelectProduct={handleOpenProduct}
              bottomInset={bottomInset}
            />
          )}
        </>
      ) : (
        <IdleContent
          history={history}
          onSelectRecent={handleSelectRecent}
          onRemoveRecent={removeTerm}
          onClearHistory={clearAll}
          onShowAll={handleShowAllProducts}
          bottomInset={bottomInset}
        />
      )}

      {filterOpen ? (
        <SearchFilterSheet
          categories={categories}
          filters={filters}
          onClose={() => setFilterOpen(false)}
          onApply={handleApplyFilters}
        />
      ) : null}

      {sortOpen ? (
        <SortSheet
          sortKey={sortKey}
          onClose={() => setSortOpen(false)}
          onSelect={handleSortSelect}
        />
      ) : null}
    </SafeAreaView>
  );
}

function CategoryStrip({ categories, selected, onSelect }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        paddingHorizontal: theme.layout.screenPadding,
        paddingTop: theme.spacing.md,
        gap: theme.spacing.sm,
      }}>
      <CategoryPill
        label={t('সব')}
        selected={selected === 'all'}
        onPress={() => onSelect('all')}
      />
      {categories.map((category) => (
        <CategoryPill
          key={category.slug}
          label={category.nameBn}
          icon={category.icon}
          selected={selected === category.slug}
          onPress={() => onSelect(category.slug)}
        />
      ))}
    </ScrollView>
  );
}

function CategoryPill({ label, icon, selected, onPress }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(label)}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.categoryPill,
        {
          backgroundColor: selected
            ? theme.colors.primary
            : theme.colors.surface,
          borderColor: selected ? theme.colors.primary : theme.colors.border,
          borderRadius: theme.radius.full,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      {icon ? (
        <Text
          allowFontScaling={false}
          accessible={false}
          importantForAccessibility="no"
          style={styles.categoryIcon}>
          {icon}
        </Text>
      ) : null}
      <AppText
        variant="caption"
        color={selected ? 'textInverse' : 'textPrimary'}
        style={{ fontFamily: theme.fonts.semibold }}>
        {label}
      </AppText>
    </Pressable>
  );
}

function SearchToolbar({
  activeFilterCount,
  sortLabel,
  hasPriceFilter,
  priceFilterLabel,
  onOpenFilters,
  onOpenSort,
  onClearPrice,
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View
      style={{
        paddingHorizontal: theme.layout.screenPadding,
        paddingTop: theme.spacing.md,
      }}>
      <View style={[styles.toolbar, { gap: theme.spacing.sm }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            activeFilterCount > 0
              ? t('ফিল্টার, {count}টি সক্রিয়', {
                  count: formatCount(activeFilterCount),
                })
              : t('ফিল্টার খুলুন')
          }
          onPress={onOpenFilters}
          style={({ pressed }) => [
            styles.toolButton,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.full,
              opacity: pressed ? 0.7 : 1,
            },
          ]}>
          <Text
            allowFontScaling={false}
            accessible={false}
            importantForAccessibility="no"
            style={styles.toolIcon}>
            ⚙
          </Text>
          <AppText variant="caption" color="textPrimary">
            {t('ফিল্টার')}
          </AppText>
          {activeFilterCount > 0 ? (
            <View
              style={[
                styles.countBadge,
                {
                  backgroundColor: theme.colors.primary,
                  borderRadius: theme.radius.full,
                },
              ]}>
              <Text
                allowFontScaling={false}
                style={[styles.countBadgeText, { color: theme.colors.textInverse }]}>
                {activeFilterCount}
              </Text>
            </View>
          ) : null}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('সাজান, বর্তমানে {sort}', {
            sort: t(sortLabel),
          })}
          onPress={onOpenSort}
          style={({ pressed }) => [
            styles.toolButton,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.full,
              opacity: pressed ? 0.7 : 1,
            },
          ]}>
          <Text
            allowFontScaling={false}
            accessible={false}
            importantForAccessibility="no"
            style={styles.toolIcon}>
            ⇅
          </Text>
          <AppText variant="caption" color="textPrimary" numberOfLines={1}>
            {t('সাজান')}
          </AppText>
          <AppText
            variant="caption"
            color="textMuted"
            numberOfLines={1}
            style={styles.sortValue}>
            {sortLabel}
          </AppText>
        </Pressable>
      </View>

      {hasPriceFilter && priceFilterLabel ? (
        <View style={[styles.priceChipRow, { marginTop: theme.spacing.sm }]}>
          <View
            style={[
              styles.priceChip,
              {
                backgroundColor: theme.colors.primaryLight,
                borderRadius: theme.radius.full,
              },
            ]}>
            <AppText variant="caption" color="primaryDark">
              {priceFilterLabel}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('দামের ফিল্টার সরান')}
              onPress={onClearPrice}
              hitSlop={8}
              style={({ pressed }) => [
                styles.priceChipClear,
                { opacity: pressed ? 0.6 : 1 },
              ]}>
              <Text
                allowFontScaling={false}
                style={[styles.priceChipClearText, { color: theme.colors.primaryDark }]}>
                ✕
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function ResultSummary({
  query,
  count,
  hasPriceFilter,
  priceFilterLabel,
  onClearPrice,
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const label = query
    ? t('"{query}" এর ফলাফল', { query })
    : t('সব পণ্য');

  return (
    <View
      style={[
        styles.resultSummary,
        {
          paddingHorizontal: theme.layout.screenPadding,
          paddingTop: theme.spacing.sm,
          gap: theme.spacing.sm,
        },
      ]}>
      <AppText variant="bodySmall" color="textSecondary">
        {`${label} · ${t('{count}টি পণ্য', { count: formatCount(count) })}`}
      </AppText>

      {hasPriceFilter && priceFilterLabel ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('দামের ফিল্টার {range}, সরিয়ে ফেলুন', {
            range: priceFilterLabel,
          })}
          onPress={onClearPrice}
          hitSlop={8}
          style={({ pressed }) => [
            {
              backgroundColor: theme.colors.surfaceSecondary,
              borderRadius: theme.radius.full,
              paddingHorizontal: theme.spacing.sm,
              paddingVertical: 2,
              opacity: pressed ? 0.6 : 1,
            },
          ]}>
          <AppText variant="caption" color="textSecondary">
            {priceFilterLabel} ✕
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

function SuggestionList({
  query,
  suggestions,
  total,
  bottomInset,
  onSelect,
  onShowAll,
  onShowAllProducts,
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  if (suggestions.length === 0) {
    return (
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomInset }}>
        <SearchEmptyState query={query} onShowAll={onShowAllProducts} />
      </ScrollView>
    );
  }

  return (
    <FlatList
      style={styles.suggestionList}
      data={suggestions}
      keyExtractor={(item) => `suggestion-${item.id}`}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <SearchSuggestionRow
          product={item}
          query={query}
          onPress={() => onSelect(item)}
        />
      )}
      ItemSeparatorComponent={() => (
        <View style={{ height: theme.spacing.sm }} />
      )}
      ListHeaderComponent={
        <AppText
          variant="bodySmall"
          color="textSecondary"
          style={{ marginBottom: theme.spacing.sm }}>
          {`${t('প্রস্তাবিত পণ্য')} · ${t('{count}টি মিল', {
            count: formatCount(total),
          })}`}
        </AppText>
      }
      ListFooterComponent={
        total > suggestions.length || String(query).trim() ? (
          <AppButton
            label={t('সব ফলাফল দেখুন')}
            variant="outline"
            fullWidth
            onPress={onShowAll}
            style={{ marginTop: theme.spacing.md }}
          />
        ) : null
      }
      contentContainerStyle={{
        paddingHorizontal: theme.layout.screenPadding,
        paddingTop: theme.spacing.md,
        paddingBottom: bottomInset,
      }}
    />
  );
}

function IdleContent({
  history,
  onSelectRecent,
  onRemoveRecent,
  onClearHistory,
  onShowAll,
  bottomInset,
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: bottomInset }}>
      <RecentSearches
        history={history}
        onSelect={onSelectRecent}
        onRemove={onRemoveRecent}
        onClear={onClearHistory}
      />

      <View
        style={{
          paddingHorizontal: theme.layout.screenPadding,
          marginTop: theme.layout.sectionGap,
        }}>
        <AppCard padding="xl" style={styles.idleCard}>
          <Text allowFontScaling={false} style={styles.idleIcon}>
            🔎
          </Text>
          <AppText variant="heading3" color="textPrimary" align="center">
            {t('পণ্যের নাম লিখে খুঁজুন')}
          </AppText>
          <AppText
            variant="bodySmall"
            color="textSecondary"
            align="center"
            style={{ marginTop: theme.spacing.sm }}>
            {t('বাংলা বা ইংরেজি নাম, আংশিক শব্দ কিংবা ক্যাটাগরি দিয়েও খোঁজা যায়। যেমন: চাল, ডাল, chal।')}
          </AppText>

          <AppButton
            label={t('সব পণ্য দেখুন')}
            variant="outline"
            fullWidth
            onPress={onShowAll}
            style={{ marginTop: theme.spacing.lg }}
          />
        </AppCard>

        <AppText
          variant="caption"
          color="textMuted"
          align="center"
          style={{ marginTop: theme.spacing.lg }}>
          {t('সাম্প্রতিক সার্চ শুধু এই ডিভাইসে সংরক্ষিত থাকে।')}
        </AppText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  input: {
    fontSize: 16,
  },
  searchIcon: {
    fontSize: 16,
  },
  clearButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearIcon: {
    fontSize: 13,
    lineHeight: 16,
    textAlign: 'center',
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  categoryIcon: {
    fontSize: 13,
    marginRight: 4,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toolButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    minHeight: 36,
    maxWidth: '62%',
  },
  toolIcon: {
    fontSize: 14,
    marginRight: 5,
  },
  sortValue: {
    marginLeft: 5,
    flexShrink: 1,
  },
  countBadge: {
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  countBadgeText: {
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '700',
  },
  priceChipRow: {
    flexDirection: 'row',
  },
  priceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
    paddingRight: 4,
    paddingVertical: 5,
  },
  priceChipClear: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  priceChipClearText: {
    fontSize: 10,
  },
  resultSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  suggestionList: {
    flex: 1,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  idleCard: {
    alignItems: 'center',
  },
  idleIcon: {
    fontSize: 38,
    lineHeight: 46,
  },
});
