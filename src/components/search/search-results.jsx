import {
  FlatList,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { ProductCard } from '@/components/products/product-card';
import { AppButton, AppCard, AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * Two/three-column results grid.
 *
 * `numColumns` changes with the window width, so the list is keyed by the
 * column count; React Native requires a remount when that prop changes.
 */
export function SearchResults({ results, onSelectProduct, bottomInset = 0 }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const columns = width >= 760 ? 3 : 2;

  return (
    <FlatList
      key={`search-grid-${columns}`}
      style={styles.list}
      data={results}
      numColumns={columns}
      keyExtractor={(item) => `search-product-${item.id}`}
      renderItem={({ item }) => (
        <ProductCard
          product={item}
          onPress={() => onSelectProduct(item)}
          style={styles.cell}
        />
      )}
      columnWrapperStyle={{
        gap: theme.spacing.md,
        marginBottom: theme.spacing.md,
      }}
      contentContainerStyle={{
        paddingHorizontal: theme.layout.screenPadding,
        paddingTop: theme.spacing.sm,
        paddingBottom: bottomInset + theme.spacing['2xl'],
      }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      initialNumToRender={8}
      windowSize={7}
      removeClippedSubviews
      ListFooterComponent={
        <AppText
          variant="caption"
          color="textMuted"
          align="center"
          style={{ marginTop: theme.spacing.sm }}>
          {t('দাম বাজারভেদে ভিন্ন হতে পারে।')}
        </AppText>
      }
    />
  );
}

/** Honest no-match state for both suggestions and committed results. */
export function SearchEmptyState({
  query,
  hasFilters = false,
  onResetFilters,
  onShowAll,
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const cleanQuery = String(query ?? '').trim();
  const message = cleanQuery
    ? t('"{query}" এর সাথে মিলে এমন কোনো পণ্য পাওয়া যায়নি।', {
        query: cleanQuery,
      })
    : t('এই ফিল্টার অনুযায়ী কোনো পণ্য পাওয়া যায়নি।');

  return (
    <View
      style={{
        paddingHorizontal: theme.layout.screenPadding,
        paddingTop: theme.layout.sectionGap,
      }}>
      <AppCard
        padding="xl"
        style={styles.emptyCard}
        accessibilityLiveRegion="polite">
        <Text allowFontScaling={false} style={styles.emptyIcon}>
          🔍
        </Text>

        <AppText
          variant="heading3"
          color="textPrimary"
          align="center"
          style={{ marginTop: theme.spacing.sm }}>
          {t('কোনো পণ্য পাওয়া যায়নি')}
        </AppText>

        <AppText
          variant="bodySmall"
          color="textSecondary"
          align="center"
          style={{ marginTop: theme.spacing.sm }}>
          {`${message} ${t('বানান ঠিক আছে কিনা দেখুন অথবা অন্য শব্দ দিয়ে খুঁজুন।')}`}
        </AppText>

        {hasFilters && onResetFilters ? (
          <AppButton
            label={t('ফিল্টার রিসেট করুন')}
            variant="outline"
            fullWidth
            onPress={onResetFilters}
            style={{ marginTop: theme.spacing.lg }}
          />
        ) : null}

        {onShowAll ? (
          <AppButton
            label={t('সব পণ্য দেখুন')}
            variant={hasFilters ? 'ghost' : 'outline'}
            fullWidth
            onPress={onShowAll}
            style={{ marginTop: theme.spacing.sm }}
          />
        ) : null}
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
  },
  cell: {
    flex: 1,
    minWidth: 0,
  },
  emptyCard: {
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 40,
    lineHeight: 48,
  },
});
