import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FavoriteButton } from '@/components/favorites/favorite-button';
import { ProductImage } from '@/components/products/product-image';
import { ProductErrorState } from '@/components/products/product-status';
import { AppButton, AppCard, AppText, LoadingIndicator } from '@/components/ui';
import { useCatalogData } from '@/hooks/use-catalog-data';
import { useTranslation } from '@/i18n';
import { formatCount, formatPrice, formatUnitLabel } from '@/lib/format';
import { useFavorites } from '@/providers/FavoritesProvider';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * Favorites tab.
 *
 * Only IDs are stored locally; the visible product data always comes from the
 * real `/products` payload. If the catalogue no longer contains a saved ID, the
 * screen says so honestly and lets the user remove those stale entries.
 */
export function FavoritesScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const {
    favoriteIds,
    hydrated,
    storageError,
    removeFavorites,
  } = useFavorites();
  const { status, products, error, retry } = useCatalogData();

  const productById = useMemo(
    () => new Map(products.map((product) => [String(product.id), product])),
    [products]
  );

  const favoriteProducts = useMemo(
    () =>
      favoriteIds
        .map((id) => productById.get(id))
        .filter((product) => Boolean(product)),
    [favoriteIds, productById]
  );

  const missingIds = useMemo(
    () => favoriteIds.filter((id) => !productById.has(id)),
    [favoriteIds, productById]
  );

  const handleOpenProduct = useCallback(
    (product) => {
      router.push({
        pathname: '/product/[id]',
        params: { id: String(product.id) },
      });
    },
    [router]
  );

  const handleRemoveMissing = useCallback(() => {
    removeFavorites(missingIds);
  }, [missingIds, removeFavorites]);

  const showEmpty = hydrated && favoriteIds.length === 0;
  const waitingForCatalog =
    !hydrated || (favoriteIds.length > 0 && status === 'loading');

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        <View
          style={{
            paddingHorizontal: theme.layout.screenPadding,
            paddingTop: theme.spacing.lg,
          }}>
          <AppText
            variant="heading1"
            color="textPrimary"
            accessibilityRole="header">
            {t('আমার পছন্দের পণ্য')}
          </AppText>

          <AppText
            variant="bodyMedium"
            color="textSecondary"
            style={{ marginTop: theme.spacing.xs }}>
            {t('দাম বদলালেও আপনার পছন্দের পণ্য এখানেই থাকবে')}
          </AppText>

          {hydrated && favoriteIds.length > 0 ? (
            <AppText
              variant="caption"
              color="textMuted"
              style={{ marginTop: theme.spacing.sm }}>
              {t('{count}টি সংরক্ষিত পণ্য', {
                count: formatCount(favoriteIds.length),
              })}
            </AppText>
          ) : null}

          {storageError ? (
            <AppText
              variant="caption"
              color="warning"
              style={{ marginTop: theme.spacing.sm }}
              accessibilityLiveRegion="polite">
              {t('পছন্দের তালিকা ডিভাইসে সংরক্ষণ করা যাচ্ছে না। এখনকার পরিবর্তনগুলো অ্যাপ বন্ধ হলে হারিয়ে যেতে পারে।')}
            </AppText>
          ) : null}
        </View>

        {showEmpty ? (
          <EmptyFavorites />
        ) : waitingForCatalog ? (
          <LoadingIndicator fullScreen label={t('পছন্দের পণ্য লোড হচ্ছে...')} />
        ) : status === 'error' ? (
          <ProductErrorState
            message={error}
            onRetry={retry}
          />
        ) : favoriteProducts.length === 0 ? (
          <EmptyFavorites />
        ) : (
          <>
            {missingIds.length > 0 ? (
              <AppCard
                padding="md"
                style={{
                  marginHorizontal: theme.layout.screenPadding,
                  marginTop: theme.spacing.md,
                }}>
                <AppText variant="bodySmall" color="textSecondary">
                  {t('{count}টি সংরক্ষিত পণ্য এই মুহূর্তে পাওয়া যাচ্ছে না।', {
                    count: formatCount(missingIds.length),
                  })}
                </AppText>
                <AppButton
                  label={t('অনুপলব্ধ পণ্য সরান')}
                  variant="ghost"
                  size="sm"
                  onPress={handleRemoveMissing}
                  style={{ marginTop: theme.spacing.sm }}
                />
              </AppCard>
            ) : null}

            <FlatList
              style={styles.list}
              data={favoriteProducts}
              keyExtractor={(item) => `favorite-${item.id}`}
              renderItem={({ item }) => (
                <FavoriteRow
                  product={item}
                  onOpen={() => handleOpenProduct(item)}
                />
              )}
              ItemSeparatorComponent={() => (
                <View style={{ height: theme.spacing.sm }} />
              )}
              contentContainerStyle={{
                paddingHorizontal: theme.layout.screenPadding,
                paddingTop: theme.spacing.md,
                paddingBottom: theme.spacing['2xl'],
              }}
              showsVerticalScrollIndicator={false}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

function FavoriteRow({ product, onOpen }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const unitLabel = formatUnitLabel(product.unit);
  const hasPrice = product.today !== null && product.today !== undefined;
  const priceLabel = hasPrice
    ? formatPrice(product.today)
    : t('দাম পাওয়া যায়নি');
  const priceWithUnit = unitLabel ? `${priceLabel} ${unitLabel}` : priceLabel;
  const accessibilityLabel = t('{name}, {price}। বিস্তারিত দেখতে খুলুন।', {
    name: product.nameBn,
    price: priceWithUnit,
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={t('পণ্যের বিস্তারিত দেখতে খুলুন')}
      onPress={onOpen}
      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
      <AppCard padding="md" style={styles.row}>
        <ProductImage
          image={product.image}
          fallback={product.categoryIcon}
          width={64}
          height={64}
          emojiSize={32}
          backgroundColor={theme.colors.primaryLight}
          accessibilityLabel={t('{name} এর ছবি', { name: product.nameBn })}
        />

        <View style={styles.rowBody}>
          <AppText
            variant="bodyMedium"
            color="textPrimary"
            numberOfLines={2}
            style={{ fontFamily: theme.fonts.semibold }}>
            {product.nameBn}
          </AppText>

          {product.categoryNameBn ? (
            <AppText
              variant="caption"
              color="textMuted"
              numberOfLines={1}
              style={{ marginTop: 1 }}>
              {product.categoryNameBn}
            </AppText>
          ) : null}

          <View
            style={[
              styles.priceRow,
              { marginTop: theme.spacing.xs, gap: theme.spacing.sm },
            ]}>
            <AppText variant="heading3" color="textPrimary" numberOfLines={1}>
              {priceLabel}
            </AppText>
            {unitLabel ? (
              <AppText variant="caption" color="textSecondary">
                {unitLabel}
              </AppText>
            ) : null}
          </View>
        </View>

        <View style={styles.rowActions}>
          <FavoriteButton
            productId={product.id}
            productName={product.nameBn}
            size="sm"
          />
          <Text
            allowFontScaling={false}
            accessible={false}
            importantForAccessibility="no"
            style={{
              color: theme.colors.textMuted,
              fontSize: 22,
              lineHeight: 24,
              marginTop: theme.spacing.xs,
            }}>
            ›
          </Text>
        </View>
      </AppCard>
    </Pressable>
  );
}

function EmptyFavorites() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View
      style={{
        paddingHorizontal: theme.layout.screenPadding,
        paddingTop: theme.layout.sectionGap,
      }}>
      <AppCard padding="xl" style={styles.emptyCard}>
        <Text allowFontScaling={false} style={styles.emptyIcon}>
          🤍
        </Text>
        <AppText
          variant="heading3"
          color="textPrimary"
          align="center"
          style={{ marginTop: theme.spacing.sm }}>
          {t('এখনো কোনো পণ্য পছন্দের তালিকায় যোগ করেননি।')}
        </AppText>
        <AppText
          variant="bodySmall"
          color="textSecondary"
          align="center"
          style={{ marginTop: theme.spacing.sm }}>
          {t('হোম, ক্যাটাগরি বা পণ্যের বিস্তারিত পাতায় ♥ চাপ দিয়ে পছন্দের তালিকায় যোগ করুন।')}
        </AppText>
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  list: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
  },
  rowActions: {
    alignItems: 'center',
  },
  emptyCard: {
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 42,
    lineHeight: 52,
  },
});
