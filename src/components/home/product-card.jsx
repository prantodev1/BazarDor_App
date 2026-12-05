import { StyleSheet, Text, View } from 'react-native';

import { AppCard, AppText } from '@/components/ui';
import {
  formatChangePhrase,
  formatPercent,
  formatPrice,
  formatUnitLabel,
} from '@/lib/format';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * Real product card used inside the horizontal Home carousel.
 *
 * Price, unit and change all come from the API. When a field is missing the
 * card shows "—" or hides the badge rather than inventing a value.
 */
export function ProductCard({ product }) {
  const { theme } = useAppTheme();
  const unitLabel = formatUnitLabel(product.unit);
  const priceLabel =
    product.today === null
      ? 'দাম পাওয়া যায়নি'
      : `আজকের দাম ${formatPrice(product.today)}${
          unitLabel ? `, ${unitLabel}` : ''
        }`;

  return (
    <AppCard
      accessible
      accessibilityLabel={`${product.nameBn}, ${priceLabel}। ${formatChangePhrase(
        product.change
      )}।`}
      padding="md"
      shadow="subtle"
      style={styles.card}>
      <View>
        <View style={styles.topRow}>
          <View
            style={[
              styles.imageBubble,
              {
                backgroundColor: theme.colors.surfaceSecondary,
                borderRadius: theme.radius.medium,
              },
            ]}>
            <Text allowFontScaling={false} style={styles.image}>
              {product.image || product.categoryIcon || '🛒'}
            </Text>
          </View>

          <ChangeBadge change={product.change} />
        </View>

        <AppText
          variant="bodySmall"
          color="textPrimary"
          numberOfLines={1}
          style={[styles.name, { fontFamily: theme.fonts.semibold }]}>
          {product.nameBn}
        </AppText>
      </View>

      <View>
        {product.categoryNameBn ? (
          <AppText
            variant="caption"
            color="textMuted"
            numberOfLines={1}
            style={{ marginBottom: 2 }}>
            {product.categoryNameBn}
          </AppText>
        ) : null}

        <AppText variant="heading3" color="textPrimary" numberOfLines={1}>
          {formatPrice(product.today)}
        </AppText>

        {unitLabel ? (
          <AppText
            variant="caption"
            color="textSecondary"
            numberOfLines={1}
            style={{ marginTop: 1 }}>
            {unitLabel}
          </AppText>
        ) : null}
      </View>
    </AppCard>
  );
}

function ChangeBadge({ change }) {
  const { theme } = useAppTheme();

  if (!change) {
    return null;
  }

  const isUp = change.dir === 'up';
  const isDown = change.dir === 'down';

  const backgroundColor = isUp
    ? theme.colors.priceUpSoft
    : isDown
      ? theme.colors.priceDownSoft
      : theme.colors.surfaceSecondary;
  const color = isUp ? 'priceUp' : isDown ? 'priceDown' : 'textSecondary';
  const text = isUp
    ? `▲ ${formatPercent(change.pct)}`
    : isDown
      ? `▼ ${formatPercent(change.pct)}`
      : 'অপরিবর্তিত';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor,
          borderRadius: theme.radius.full,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: 3,
        },
      ]}>
      <AppText
        variant="caption"
        color={color}
        numberOfLines={1}
        style={{ fontFamily: theme.fonts.semibold }}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 170,
    height: 190,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 6,
  },
  imageBubble: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    fontSize: 24,
  },
  name: {
    marginTop: 10,
  },
  badge: {
    flexShrink: 0,
    minHeight: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
