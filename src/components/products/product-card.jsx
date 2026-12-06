import { Pressable, StyleSheet, View } from 'react-native';

import { FavoriteButton } from '@/components/favorites/favorite-button';
import { AppCard, AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import {
  formatChangePhrase,
  formatPrice,
  formatUnitLabel,
} from '@/lib/format';
import { useAppTheme } from '@/providers/ThemeProvider';

import { PriceChangeBadge } from './price-change-badge';
import { ProductImage } from './product-image';

/**
 * Reusable product card.
 *
 * `variant="grid"` is the two-column listing card (image, previous price).
 * `variant="compact"` keeps the smaller Home carousel shape.
 *
 * Every value is read from the API. Missing prices show an honest message,
 * and a previous price / change pill is only rendered when the API supplied it.
 */
export function ProductCard({
  product,
  onPress,
  variant = 'grid',
  style,
  showFavorite = true,
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const isCompact = variant === 'compact';
  const unitLabel = formatUnitLabel(product.unit);
  const hasPrice = product.today !== null && product.today !== undefined;
  const priceLabel = hasPrice
    ? formatPrice(product.today)
    : t('দাম পাওয়া যায়নি');
  const previousLabel =
    product.yesterday !== null && product.yesterday !== undefined
      ? formatPrice(product.yesterday)
      : null;
  const changePhrase = formatChangePhrase(product.change);
  const priceWithUnit = unitLabel ? `${priceLabel} ${unitLabel}` : priceLabel;
  const previousText = previousLabel
    ? `, ${t('আগের দাম {price}', { price: previousLabel })}`
    : '';

  const accessibilityLabel = t('{name}, {price}{previous}। {change}।', {
    name: product.nameBn,
    price: priceWithUnit,
    previous: previousText,
    change: changePhrase,
  });

  const card = (
    <AppCard
      padding="md"
      shadow="subtle"
      style={[styles.card, isCompact ? styles.compactCard : styles.gridCard]}>
      {isCompact ? (
        <View style={styles.compactTopRow}>
          <ProductImage
            image={product.image}
            fallback={product.categoryIcon}
            width={46}
            height={46}
            emojiSize={24}
          />
          <View style={[styles.compactActions, { gap: theme.spacing.xs }]}>
            <PriceChangeBadge
              change={product.change}
              style={{ flexShrink: 1 }}
            />
            {showFavorite && product.id !== null && product.id !== undefined ? (
              <FavoriteButton
                productId={product.id}
                productName={product.nameBn}
                size="sm"
              />
            ) : null}
          </View>
        </View>
      ) : (
        <View style={styles.imageWrap}>
          <ProductImage
            image={product.image}
            fallback={product.categoryIcon}
            width="100%"
            height={92}
            emojiSize={40}
            backgroundColor={theme.colors.primaryLight}
          />
          <View style={styles.badgeOverlay}>
            <PriceChangeBadge change={product.change} />
          </View>
        </View>
      )}

      {!isCompact &&
      showFavorite &&
      product.id !== null &&
      product.id !== undefined ? (
        <View style={styles.favoriteOverlay}>
          <FavoriteButton
            productId={product.id}
            productName={product.nameBn}
            size="sm"
          />
        </View>
      ) : null}

      <View
        style={{
          marginTop: isCompact ? theme.spacing.sm : theme.spacing.md,
        }}>
        <AppText
          variant={isCompact ? 'bodySmall' : 'bodyMedium'}
          color="textPrimary"
          numberOfLines={isCompact ? 1 : 2}
          style={[
            styles.name,
            {
              fontFamily: theme.fonts.semibold,
              minHeight: isCompact ? undefined : 44,
            },
          ]}>
          {product.nameBn}
        </AppText>

        {product.categoryNameBn ? (
          <AppText
            variant="caption"
            color="textMuted"
            numberOfLines={1}
            style={{ marginTop: 2 }}>
            {product.categoryNameBn}
          </AppText>
        ) : null}
      </View>

      <View style={{ marginTop: theme.spacing.sm }}>
        {hasPrice ? (
          <AppText
            variant={isCompact ? 'heading3' : 'heading2'}
            color="textPrimary"
            numberOfLines={1}>
            {priceLabel}
          </AppText>
        ) : (
          <AppText variant="bodySmall" color="textMuted" numberOfLines={1}>
            {priceLabel}
          </AppText>
        )}

        {unitLabel ? (
          <AppText
            variant="caption"
            color="textSecondary"
            numberOfLines={1}
            style={{ marginTop: 1 }}>
            {unitLabel}
          </AppText>
        ) : null}

        {!isCompact && previousLabel ? (
          <AppText
            variant="caption"
            color="textMuted"
            numberOfLines={1}
            style={{ marginTop: 4 }}>
            {t('আগের দাম {price}', { price: previousLabel })}
          </AppText>
        ) : null}
      </View>
    </AppCard>
  );

  const wrapperStyle = [
    styles.wrapper,
    isCompact ? styles.compactWrapper : styles.gridWrapper,
    style,
  ];

  if (!onPress) {
    return <View style={wrapperStyle}>{card}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={t('পণ্যের বিস্তারিত দেখতে খুলুন')}
      onPress={onPress}
      style={({ pressed }) => [
        ...wrapperStyle,
        { opacity: pressed ? 0.7 : 1 },
      ]}>
      {card}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    minWidth: 0,
  },
  gridWrapper: {
    flex: 1,
  },
  compactWrapper: {
    width: 170,
  },
  card: {
    justifyContent: 'space-between',
  },
  gridCard: {
    flex: 1,
    minHeight: 260,
  },
  compactCard: {
    width: '100%',
    height: 190,
  },
  compactTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 6,
  },
  compactActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexShrink: 1,
    minWidth: 0,
  },
  imageWrap: {
    position: 'relative',
    width: '100%',
  },
  favoriteOverlay: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 3,
  },
  badgeOverlay: {
    position: 'absolute',
    top: 6,
    right: 6,
  },
  name: {
    includeFontPadding: false,
  },
});
