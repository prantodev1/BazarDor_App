import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ProductImage } from '@/components/products/product-image';
import { AppCard, AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { formatPrice, formatUnitLabel } from '@/lib/format';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * One live search suggestion.
 *
 * Tapping it opens the existing Product Details screen. The row shows only real
 * API fields (emoji image, Bengali name, category, today's price and unit).
 */
export function SearchSuggestionRow({ product, onPress, query = '' }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const productName = String(product?.nameBn ?? '');
  const cleanQuery = String(query ?? '').trim();
  const matchIndex = cleanQuery
    ? productName.toLowerCase().indexOf(cleanQuery.toLowerCase())
    : -1;
  const nameContent =
    matchIndex >= 0 ? (
      <>
        {productName.slice(0, matchIndex)}
        <Text style={{ color: theme.colors.primary }}>
          {productName.slice(matchIndex, matchIndex + cleanQuery.length)}
        </Text>
        {productName.slice(matchIndex + cleanQuery.length)}
      </>
    ) : (
      productName
    );
  const unitLabel = formatUnitLabel(product.unit);
  const hasPrice = product.today !== null && product.today !== undefined;
  const priceLabel = hasPrice
    ? formatPrice(product.today)
    : t('দাম পাওয়া যায়নি');
  const priceWithUnit = unitLabel ? `${priceLabel} ${unitLabel}` : priceLabel;
  const detailsLabel = t('{name}, {price}। পণ্যের বিস্তারিত খুলুন।', {
    name: product.nameBn,
    price: priceWithUnit,
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={detailsLabel}
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
      <AppCard padding="md" style={styles.row}>
        <ProductImage
          image={product.image}
          fallback={product.categoryIcon}
          width={48}
          height={48}
          emojiSize={24}
          backgroundColor={theme.colors.primaryLight}
          accessibilityLabel={t('{name} এর ছবি', { name: product.nameBn })}
        />

        <View style={styles.body}>
          <AppText
            variant="bodyMedium"
            color="textPrimary"
            numberOfLines={1}
            style={{ fontFamily: theme.fonts.semibold }}>
            {nameContent}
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
        </View>

        <View style={styles.price}>
          <AppText variant="bodySmall" color="textPrimary" numberOfLines={1}>
            {priceLabel}
          </AppText>
          {unitLabel ? (
            <AppText variant="caption" color="textMuted" numberOfLines={1}>
              {unitLabel}
            </AppText>
          ) : null}
        </View>

        <Text
          allowFontScaling={false}
          accessible={false}
          importantForAccessibility="no"
          style={[styles.chevron, { color: theme.colors.textMuted }]}>
          ›
        </Text>
      </AppCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  body: {
    flex: 1,
    minWidth: 0,
  },
  price: {
    alignItems: 'flex-end',
    maxWidth: 110,
  },
  chevron: {
    fontSize: 22,
    lineHeight: 24,
  },
});
