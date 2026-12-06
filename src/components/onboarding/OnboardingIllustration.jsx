import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { AppCard, AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import {
  formatCount,
  formatPercent,
  formatPrice,
  formatUnit,
} from '@/lib/format';
import { useAppTheme } from '@/providers/ThemeProvider';

const CATEGORY_CHIPS = [
  { icon: '🍚', name: 'চাল' },
  { icon: '🥬', name: 'সবজি' },
  { icon: '🐟', name: 'মাছ' },
  { icon: '🫘', name: 'ডাল' },
];

const PLAN_ROWS = [
  { icon: '🍚', name: 'চাল', quantity: 5, unit: 'kg', price: 325, done: true },
  { icon: '🥬', name: 'সবজি', quantity: 2, unit: 'kg', price: 120, done: true },
  { icon: '🐟', name: 'মাছ', quantity: 1, unit: 'kg', price: 240, done: false },
];

/**
 * OnboardingIllustration
 *
 * Decorative, asset-light visuals built from the design tokens. Slide one
 * reuses the website's own `bazar-hero.png` illustration; the other two are
 * small UI mock-ups so the app ships without heavy images.
 */
export function OnboardingIllustration({ variant }) {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.stage}>
      <View style={[styles.halo, { backgroundColor: theme.colors.primaryLight }]} />

      {variant === 'prices' ? <PricesVisual theme={theme} /> : null}
      {variant === 'search' ? <SearchVisual theme={theme} /> : null}
      {variant === 'plan' ? <PlanVisual theme={theme} /> : null}
    </View>
  );
}

function PricesVisual({ theme }) {
  return (
    <View style={styles.fill}>
      <Image
        source={require('@/assets/images/onboarding/bazar-hero.png')}
        style={styles.heroImage}
        contentFit="contain"
        transition={150}
      />

      <AppCard padding="md" style={styles.priceCard}>
        <View style={styles.row}>
          <View style={[styles.emojiBubble, { backgroundColor: theme.colors.surfaceSecondary }]}>
            <Text style={styles.emoji} allowFontScaling={false}>
              🥔
            </Text>
          </View>

          <View style={styles.grow}>
            <AppText variant="bodySmall" color="textSecondary">
              আলু
            </AppText>
            <AppText variant="heading3" color="textPrimary">
              {formatPrice(35)}
            </AppText>
          </View>

          <View style={[styles.trendChip, { backgroundColor: theme.colors.priceUpSoft }]}>
            <AppText variant="caption" color="priceUp">
              {`▲ ${formatPercent(2.5)}`}
            </AppText>
          </View>
        </View>
      </AppCard>
    </View>
  );
}

function SearchVisual({ theme }) {
  return (
    <View style={styles.centeredColumn}>
      <AppCard padding="md" style={styles.searchBar}>
        <Text style={styles.searchIcon} allowFontScaling={false}>
          🔍
        </Text>
        <AppText variant="bodyMedium" color="textMuted" style={styles.searchPlaceholder}>
          পণ্য খুঁজুন...
        </AppText>
      </AppCard>

      <View style={[styles.chipsRow, { marginTop: theme.spacing.md }]}>
        {CATEGORY_CHIPS.map((chip) => (
          <View
            key={chip.name}
            style={[
              styles.chip,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.full,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.xs + 2,
              },
            ]}>
            <Text style={styles.chipEmoji} allowFontScaling={false}>
              {chip.icon}
            </Text>
            <AppText variant="caption" color="textPrimary" style={styles.chipLabel}>
              {chip.name}
            </AppText>
          </View>
        ))}
      </View>

      <AppCard padding="md" style={[styles.resultCard, { marginTop: theme.spacing.md }]}>
        <Text style={styles.chipEmoji} allowFontScaling={false}>
          🍚
        </Text>
        <AppText variant="bodyMedium" color="textPrimary" style={styles.resultName}>
          চাল
        </AppText>
        <AppText variant="bodyMedium" color="primary">
          {formatPrice(65)}
        </AppText>
      </AppCard>
    </View>
  );
}

function PlanVisual({ theme }) {
  const { t } = useTranslation();

  return (
    <View style={styles.centeredColumn}>
      <AppCard padding="md" style={styles.planCard}>
        <AppText variant="bodySmall" color="textSecondary">
          আমার বাজার তালিকা
        </AppText>

        <View style={[styles.planRows, { marginTop: theme.spacing.md }]}>
          {PLAN_ROWS.map((row) => (
            <View key={row.name} style={styles.planRow}>
              <View
                style={[
                  styles.check,
                  {
                    backgroundColor: row.done ? theme.colors.primary : theme.colors.surfaceSecondary,
                    borderColor: row.done ? theme.colors.primary : theme.colors.borderStrong,
                  },
                ]}>
                <Text
                  allowFontScaling={false}
                  style={[styles.checkMark, { color: row.done ? theme.colors.textInverse : theme.colors.textMuted }]}>
                  ✓
                </Text>
              </View>

              <Text style={styles.planEmoji} allowFontScaling={false}>
                {row.icon}
              </Text>

              <View style={styles.grow}>
                <AppText variant="bodySmall" color="textPrimary">
                  {row.name}
                </AppText>
                <AppText variant="caption" color="textMuted">
                  {`${formatCount(row.quantity)} ${formatUnit(row.unit)}`}
                </AppText>
              </View>

              <AppText variant="bodySmall" color="textPrimary">
                {formatPrice(row.price)}
              </AppText>
            </View>
          ))}
        </View>

        <View style={[styles.divider, { backgroundColor: theme.colors.border, marginVertical: theme.spacing.md }]} />

        <View style={styles.row}>
          <AppText variant="bodySmall" color="textSecondary" style={styles.grow}>
            মোট হিসাব
          </AppText>
          <AppText variant="heading3" color="textPrimary">
            {formatPrice(685)}
          </AppText>
        </View>
      </AppCard>

      <View
        style={[
          styles.savingsBadge,
          {
            backgroundColor: theme.colors.priceDownSoft,
            borderRadius: theme.radius.full,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.sm,
            marginTop: theme.spacing.md,
          },
        ]}>
        <AppText variant="bodySmall" color="priceDown">
          {`${t('সাশ্রয়')} ${formatPrice(120)} 🎉`}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    maxWidth: 300,
    aspectRatio: 1,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: '88%',
    aspectRatio: 1,
    borderRadius: 999,
    opacity: 0.9,
  },
  fill: {
    ...StyleSheet.absoluteFillObject,
  },
  heroImage: {
    position: 'absolute',
    top: '8%',
    alignSelf: 'center',
    width: '72%',
    height: '60%',
  },
  priceCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  grow: {
    flex: 1,
  },
  emojiBubble: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  emoji: {
    fontSize: 22,
  },
  trendChip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  centeredColumn: {
    width: '100%',
    paddingHorizontal: 4,
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchIcon: {
    fontSize: 16,
  },
  searchPlaceholder: {
    marginLeft: 8,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  chipEmoji: {
    fontSize: 14,
  },
  chipLabel: {
    marginLeft: 5,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resultName: {
    flex: 1,
    marginLeft: 8,
  },
  planCard: {
    width: '100%',
  },
  planRows: {
    gap: 10,
  },
  planRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  check: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  checkMark: {
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 14,
  },
  planEmoji: {
    fontSize: 15,
    marginRight: 6,
  },
  divider: {
    height: 1,
  },
  savingsBadge: {
    alignSelf: 'center',
  },
});
