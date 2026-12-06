import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { formatCount } from '@/lib/format';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * CategoryCard
 *
 * One real API category: emoji icon, Bengali name and the real product count
 * derived from `/products`. The whole card is a single accessible touch target.
 */
export function CategoryCard({ category, productCount, onPress, style }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const hasCount = Number.isFinite(productCount) && productCount >= 0;
  const countLabel = hasCount
    ? productCount > 0
      ? t('{count}টি পণ্য', { count: formatCount(productCount) })
      : t('পণ্য নেই')
    : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t('{name} ক্যাটাগরি', { name: category.nameBn })}${
        countLabel ? `, ${countLabel}` : ''
      }`}
      accessibilityHint={t('এই ক্যাটাগরির পণ্যের তালিকা দেখতে খুলুন')}
      onPress={onPress}
      style={({ pressed }) => [
        style,
        styles.pressable,
        { opacity: pressed ? 0.68 : 1 },
      ]}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.large,
            padding: theme.spacing.lg,
            ...theme.shadows.subtle,
          },
        ]}>
        <View style={[styles.topRow, { gap: theme.spacing.sm }]}>
          <View
            style={[
              styles.iconBubble,
              {
                backgroundColor: theme.colors.primaryLight,
                borderRadius: theme.radius.medium,
              },
            ]}>
            <Text allowFontScaling={false} style={styles.icon}>
              {category.icon || '🛒'}
            </Text>
          </View>

          <View
            style={[
              styles.chevron,
              {
                backgroundColor: theme.colors.surfaceSecondary,
                borderRadius: theme.radius.full,
              },
            ]}>
            <Text
              allowFontScaling={false}
              style={[styles.chevronText, { color: theme.colors.textSecondary }]}>
              ›
            </Text>
          </View>
        </View>

        <AppText
          variant="bodyLarge"
          color="textPrimary"
          numberOfLines={1}
          style={{
            marginTop: theme.spacing.md,
            fontFamily: theme.fonts.semibold,
          }}>
          {category.nameBn}
        </AppText>

        {countLabel ? (
          <AppText
            variant="caption"
            color="textMuted"
            numberOfLines={1}
            style={{ marginTop: 2 }}>
            {countLabel}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
    minWidth: 0,
  },
  card: {
    flex: 1,
    minHeight: 136,
    borderWidth: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  iconBubble: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 24,
  },
  chevron: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronText: {
    fontSize: 16,
    lineHeight: 18,
    textAlign: 'center',
  },
});
