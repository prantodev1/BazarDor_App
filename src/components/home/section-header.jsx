import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * SectionHeader
 *
 * Shared title/subtitle row for every Home section. The optional action is the
 * only pressable element; Phase 04 uses it to explain that the full screen is
 * coming in a later phase instead of navigating to a dead route.
 */
export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
  style,
}) {
  const { theme } = useAppTheme();

  return (
    <View style={[styles.row, { gap: theme.spacing.md }, style]}>
      <View style={styles.grow}>
        <AppText
          variant="heading3"
          color="textPrimary"
          numberOfLines={2}
          accessibilityRole="header">
          {title}
        </AppText>

        {subtitle ? (
          <AppText
            variant="bodySmall"
            color="textSecondary"
            style={{ marginTop: theme.spacing.xs }}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${actionLabel}: ${title}`}
          onPress={onAction}
          hitSlop={10}
          style={({ pressed }) => [
            styles.action,
            {
              paddingVertical: theme.spacing.xs,
              opacity: pressed ? 0.6 : 1,
            },
          ]}>
          <AppText
            variant="bodySmall"
            color="primary"
            style={{ fontFamily: theme.fonts.semibold }}>
            {actionLabel}
          </AppText>
          <AppText variant="bodySmall" color="primary" style={styles.chevron}>
            ›
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  grow: {
    flex: 1,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  chevron: {
    marginLeft: 2,
  },
});
