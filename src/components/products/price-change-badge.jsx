import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { formatChangePhrase, formatPercent } from '@/lib/format';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * Price movement pill. The API provides `change: { dir, pct }`; when it does
 * not, the caller should simply omit this component (never invent a change).
 */
export function PriceChangeBadge({ change, style, accessible = false }) {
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
      accessible={accessible}
      accessibilityLabel={
        accessible ? formatChangePhrase(change) : undefined
      }
      style={[
        styles.badge,
        {
          backgroundColor,
          borderRadius: theme.radius.full,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: 3,
        },
        style,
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
  badge: {
    minHeight: 24,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
});
