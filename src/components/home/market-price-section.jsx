import { StyleSheet, Text, View } from 'react-native';

import { AppText } from '@/components/ui';
import {
  formatChangePhrase,
  formatCount,
  formatPercent,
} from '@/lib/format';
import { getTopMovers, getUniqueMarketCount } from '@/lib/market';
import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

import { SectionHeader } from './section-header';

/**
 * "আজকের বাজারদর" featured card.
 *
 * Every number is derived from the live API response: product count, category
 * count, distinct market count, and the largest real riser/faller of the day.
 * No price or percentage is hardcoded.
 */
export function MarketPriceSection({ products, categories, dateLabel }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { riser, faller } = getTopMovers(products);
  const marketCount = getUniqueMarketCount(products);

  const stats = [
    { key: 'products', value: formatCount(products.length), label: 'পণ্য' },
    {
      key: 'categories',
      value: formatCount(categories.length),
      label: 'ক্যাটাগরি',
    },
    { key: 'markets', value: formatCount(marketCount), label: 'বাজার' },
  ];

  return (
    <View
      style={[
        styles.section,
        {
          marginTop: theme.layout.sectionGap,
          paddingHorizontal: theme.layout.screenPadding,
        },
      ]}>
      <SectionHeader
        title={t('আজকের বাজারদর')}
        subtitle={t('নিত্যপ্রয়োজনীয় পণ্যের সর্বশেষ দাম')}
      />

      <View
        style={[
          styles.hero,
          {
            backgroundColor: theme.colors.primary,
            borderRadius: theme.radius.extraLarge,
            padding: theme.spacing.lg,
            marginTop: theme.spacing.md,
          },
        ]}>
        <View pointerEvents="none" style={styles.decorations}>
          <View style={[styles.ring, styles.ringTop]} />
          <View style={[styles.ring, styles.ringBottom]} />
        </View>

        {dateLabel ? (
          <View
            style={[
              styles.dateBadge,
              {
                backgroundColor: 'rgba(255, 255, 255, 0.14)',
                borderRadius: theme.radius.full,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.xs + 2,
              },
            ]}>
            <Text allowFontScaling={false} style={styles.dateIcon}>
              📅
            </Text>
            <AppText
              variant="caption"
              color="textInverse"
              numberOfLines={1}
              style={{ marginLeft: theme.spacing.xs }}>
              {dateLabel}
            </AppText>
          </View>
        ) : null}

        <View style={[styles.statsRow, { marginTop: theme.spacing.lg }]}>
          {stats.map((stat, index) => (
            <View
              key={stat.key}
              style={[
                styles.stat,
                index > 0 ? styles.statBorder : null,
              ]}>
              <AppText variant="heading2" color="textInverse" align="center">
                {stat.value}
              </AppText>
              <AppText
                variant="caption"
                color="rgba(255, 255, 255, 0.78)"
                align="center"
                style={{ marginTop: 2 }}>
                {stat.label}
              </AppText>
            </View>
          ))}
        </View>

        <View
          style={[
            styles.divider,
            {
              backgroundColor: 'rgba(255, 255, 255, 0.16)',
              marginVertical: theme.spacing.lg,
            },
          ]}
        />

        <AppText variant="caption" color="rgba(255, 255, 255, 0.78)">
          {t('আজকের উল্লেখযোগ্য পরিবর্তন')}
        </AppText>

        <View style={[styles.moversRow, { marginTop: theme.spacing.sm }]}>
          {riser ? <MoverChip product={riser} direction="up" /> : null}
          {faller ? <MoverChip product={faller} direction="down" /> : null}

          {!riser && !faller ? (
            <AppText variant="bodySmall" color="rgba(255, 255, 255, 0.86)">
              {t('আজ উল্লেখযোগ্য দাম পরিবর্তন নেই।')}
            </AppText>
          ) : null}
        </View>
      </View>
    </View>
  );
}

function MoverChip({ product, direction }) {
  const { theme } = useAppTheme();
  const isUp = direction === 'up';

  return (
    <View
      accessible
      accessibilityLabel={`${product.nameBn}, ${formatChangePhrase(product.change)}`}
      style={[
        styles.mover,
        {
          backgroundColor: isUp
            ? theme.colors.priceUpSoft
            : theme.colors.priceDownSoft,
          borderRadius: theme.radius.medium,
          padding: theme.spacing.sm,
        },
      ]}>
      <Text allowFontScaling={false} style={styles.moverEmoji}>
        {product.image}
      </Text>

      <View style={styles.grow}>
        <AppText
          variant="caption"
          color="textPrimary"
          numberOfLines={1}>
          {product.nameBn}
        </AppText>

        <AppText
          variant="caption"
          color={isUp ? 'priceUp' : 'priceDown'}
          style={[styles.moverValue, { fontFamily: theme.fonts.semibold }]}>
          {`${isUp ? '▲' : '▼'} ${formatPercent(product.change.pct)}`}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
  },
  hero: {
    overflow: 'hidden',
  },
  decorations: {
    ...StyleSheet.absoluteFillObject,
  },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
  },
  ringTop: {
    width: 190,
    height: 190,
    top: -90,
    right: -60,
  },
  ringBottom: {
    width: 140,
    height: 140,
    bottom: -80,
    left: -50,
  },
  dateBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateIcon: {
    fontSize: 12,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  stat: {
    flex: 1,
  },
  statBorder: {
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255, 255, 255, 0.18)',
  },
  divider: {
    height: 1,
  },
  moversRow: {
    flexDirection: 'row',
    gap: 8,
  },
  mover: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  moverEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  moverValue: {
    marginTop: 1,
  },
  grow: {
    flex: 1,
    minWidth: 0,
  },
});
