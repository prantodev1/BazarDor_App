import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/navigation/screen-header';
import { FavoriteButton } from '@/components/favorites/favorite-button';
import { AppCard, AppText, LoadingIndicator } from '@/components/ui';
import { useProductDetails } from '@/hooks/use-products';
import { useTranslation } from '@/i18n';
import {
  formatPrice,
  formatUnitLabel,
} from '@/lib/format';
import { useAppTheme } from '@/providers/ThemeProvider';

import { PriceChangeBadge } from './price-change-badge';
import { ProductImage } from './product-image';
import {
  ProductErrorState,
  ProductNotFoundState,
} from './product-status';

const PREVIOUS_PRICE_ROWS = [
  { key: 'yesterday', label: 'গতকাল' },
  { key: 'lastWeek', label: 'গত সপ্তাহে' },
  { key: 'lastMonth', label: 'গত মাসে' },
];

function hasValue(value) {
  return value !== null && value !== undefined;
}

/**
 * Product details screen for `/product/[id]`.
 *
 * Everything shown comes from the real `/products/<id>` payload. The API has
 * no description or update timestamp, so those fields are replaced with a
 * neutral note instead of invented content.
 */
export function ProductDetails({ productId }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const router = useRouter();

  const {
    status,
    data: product,
    error,
    errorCode,
    refreshing,
    refresh,
    retry,
  } = useProductDetails(productId);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  }, [router]);

  const header = (
    <ScreenHeader
      title={t('পণ্যের বিস্তারিত')}
      onBack={handleBack}
      right={
        product ? (
          <FavoriteButton
            productId={product.id}
            productName={product.nameBn}
            size="md"
          />
        ) : null
      }
    />
  );

  if (status === 'loading') {
    return (
      <SafeAreaView
        edges={['top', 'left', 'right', 'bottom']}
        style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
        {header}
        <LoadingIndicator fullScreen label={t('পণ্য লোড হচ্ছে...')} />
      </SafeAreaView>
    );
  }

  if (status === 'error') {
    return (
      <SafeAreaView
        edges={['top', 'left', 'right', 'bottom']}
        style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
        {header}
        {errorCode === 'not_found' ? (
          <ProductNotFoundState
            title={t('পণ্যটি পাওয়া যায়নি')}
            message={t('এই পণ্যটি আর পাওয়া যাচ্ছে না। অন্য পণ্য দেখুন।')}
            actionLabel={t('ফিরে যান')}
            onAction={handleBack}
          />
        ) : (
          <ProductErrorState message={error} onRetry={retry} />
        )}
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView
        edges={['top', 'left', 'right', 'bottom']}
        style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
        {header}
        <ProductNotFoundState
          title={t('পণ্যটি পাওয়া যায়নি')}
          message={t('এই পণ্যটি আর পাওয়া যাচ্ছে না। অন্য পণ্য দেখুন।')}
          actionLabel={t('ফিরে যান')}
          onAction={handleBack}
        />
      </SafeAreaView>
    );
  }

  const unitLabel = formatUnitLabel(product.unit);
  const hasPrice = hasValue(product.today);
  const previousRows = PREVIOUS_PRICE_ROWS.filter((row) =>
    hasValue(product[row.key])
  );
  const markets = Array.isArray(product.markets) ? product.markets : [];

  return (
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      {header}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: theme.layout.screenPadding,
            paddingTop: theme.spacing.sm,
            paddingBottom: theme.spacing['2xl'],
          },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          Platform.OS === 'web' ? undefined : (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={theme.colors.primary}
              colors={[theme.colors.primary]}
              progressBackgroundColor={theme.colors.surface}
            />
          )
        }>
        <AppCard padding="xl" style={styles.heroCard}>
          <ProductImage
            image={product.image}
            fallback={product.categoryIcon}
            width={132}
            height={132}
            emojiSize={68}
            backgroundColor={theme.colors.primaryLight}
            accessibilityLabel={t('{name} এর ছবি', { name: product.nameBn })}
          />

          <AppText
            variant="heading1"
            color="textPrimary"
            align="center"
            style={{ marginTop: theme.spacing.lg }}>
            {product.nameBn}
          </AppText>

          {product.categoryNameBn ? (
            <View
              style={[
                styles.categoryChip,
                {
                  backgroundColor: theme.colors.primaryLight,
                  borderRadius: theme.radius.full,
                  marginTop: theme.spacing.md,
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: theme.spacing.xs,
                },
              ]}>
              <AppText
                variant="caption"
                color="primaryDark"
                style={{ fontFamily: theme.fonts.semibold }}>
                {product.categoryIcon ? `${product.categoryIcon} ` : ''}
                {product.categoryNameBn}
              </AppText>
            </View>
          ) : null}
        </AppCard>

        <AppCard
          padding="lg"
          style={{ marginTop: theme.spacing.md }}>
          <AppText variant="bodySmall" color="textSecondary">
            {t('আজকের বাজার দর')}
          </AppText>

          <View
            style={[
              styles.priceRow,
              {
                marginTop: theme.spacing.xs,
                gap: theme.spacing.sm,
              },
            ]}>
            {hasPrice ? (
              <AppText variant="price" color="textPrimary" numberOfLines={1}>
                {formatPrice(product.today)}
              </AppText>
            ) : (
              <AppText variant="heading3" color="textMuted">
                {t('দাম পাওয়া যায়নি')}
              </AppText>
            )}

            {unitLabel ? (
              <AppText variant="bodyMedium" color="textSecondary">
                {unitLabel}
              </AppText>
            ) : null}
          </View>

          {product.change ? (
            <View
              style={[
                styles.changeRow,
                {
                  marginTop: theme.spacing.sm,
                  gap: theme.spacing.sm,
                },
              ]}>
              <PriceChangeBadge change={product.change} accessible />
              <AppText variant="caption" color="textMuted">
                {t('গতকালের তুলনায়')}
              </AppText>
            </View>
          ) : null}
        </AppCard>

        {previousRows.length > 0 ? (
          <AppCard padding="lg" style={{ marginTop: theme.spacing.md }}>
            <AppText
              variant="heading3"
              color="textPrimary"
              accessibilityRole="header">
              {t('আগের দাম')}
            </AppText>

            <View style={{ marginTop: theme.spacing.sm }}>
              {previousRows.map((row, index) => (
                <View
                  key={row.key}
                  style={[
                    styles.tableRow,
                    {
                      paddingVertical: theme.spacing.sm,
                      borderBottomWidth:
                        index === previousRows.length - 1 ? 0 : 1,
                      borderBottomColor: theme.colors.border,
                    },
                  ]}>
                  <AppText variant="bodyMedium" color="textSecondary">
                    {row.label}
                  </AppText>
                  <AppText
                    variant="bodyMedium"
                    color="textPrimary"
                    style={{ fontFamily: theme.fonts.semibold }}>
                    {formatPrice(product[row.key])}
                  </AppText>
                </View>
              ))}
            </View>
          </AppCard>
        ) : null}

        {markets.length > 0 ? (
          <AppCard padding="lg" style={{ marginTop: theme.spacing.md }}>
            <AppText
              variant="heading3"
              color="textPrimary"
              accessibilityRole="header">
              {t('বাজারভিত্তিক দাম')}
            </AppText>
            <AppText
              variant="caption"
              color="textMuted"
              style={{ marginTop: theme.spacing.xs }}>
              {t('সর্বনিম্ন – সর্বোচ্চ')}
            </AppText>

            <View style={{ marginTop: theme.spacing.sm }}>
              {markets.map((market, index) => (
                <View
                  key={`${market.market ?? 'market'}-${index}`}
                  style={[
                    styles.tableRow,
                    {
                      paddingVertical: theme.spacing.sm,
                      gap: theme.spacing.md,
                      borderBottomWidth:
                        index === markets.length - 1 ? 0 : 1,
                      borderBottomColor: theme.colors.border,
                    },
                  ]}>
                  <View style={styles.marketName}>
                    <AppText variant="bodyMedium" color="textPrimary">
                      {market.market ?? t('অজানা বাজার')}
                    </AppText>
                    {market.division ? (
                      <AppText variant="caption" color="textMuted">
                        {market.division}
                      </AppText>
                    ) : null}
                  </View>

                  <AppText
                    variant="bodySmall"
                    color="textPrimary"
                    numberOfLines={1}
                    style={{ fontFamily: theme.fonts.semibold }}>
                    {`${formatPrice(market.min)} – ${formatPrice(market.max)}`}
                  </AppText>
                </View>
              ))}
            </View>
          </AppCard>
        ) : null}

        <AppText
          variant="caption"
          color="textMuted"
          align="center"
          style={{
            marginTop: theme.spacing.xl,
            paddingHorizontal: theme.spacing.md,
          }}>
          {t('এই পণ্যের বিস্তারিত বিবরণ ও সর্বশেষ হালনাগাদের সময় এই মুহূর্তে পাওয়া যায় না। দাম বাজারভেদে ভিন্ন হতে পারে।')}
        </AppText>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  heroCard: {
    alignItems: 'center',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  marketName: {
    flex: 1,
    minWidth: 0,
  },
});
