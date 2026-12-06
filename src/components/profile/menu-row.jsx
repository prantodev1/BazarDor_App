import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppCard, AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * Shared settings/profile navigation row.
 *
 * `external` switches the trailing chevron to an external-link mark. The whole
 * card is a single accessible button with a clear Bengali label.
 */
export function MenuRow({
  icon,
  title,
  subtitle,
  onPress,
  external = false,
  style,
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const localizedTitle = t(title);
  const localizedSubtitle = subtitle ? t(subtitle) : '';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        localizedSubtitle
          ? `${localizedTitle}, ${localizedSubtitle}`
          : localizedTitle
      }
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }, style]}>
      <AppCard padding="md" style={styles.row}>
        <View
          style={[
            styles.iconBubble,
            {
              backgroundColor: theme.colors.primaryLight,
              borderRadius: theme.radius.medium,
            },
          ]}>
          <Text allowFontScaling={false} style={styles.icon}>
            {icon}
          </Text>
        </View>

        <View style={styles.body}>
          <AppText
            variant="bodyMedium"
            color="textPrimary"
            style={{ fontFamily: theme.fonts.semibold }}>
            {localizedTitle}
          </AppText>
          {localizedSubtitle ? (
            <AppText
              variant="caption"
              color="textMuted"
              numberOfLines={2}
              style={{ marginTop: 1 }}>
              {localizedSubtitle}
            </AppText>
          ) : null}
        </View>

        <Text
          allowFontScaling={false}
          accessible={false}
          importantForAccessibility="no"
          style={[styles.chevron, { color: theme.colors.textMuted }]}>
          {external ? '↗' : '›'}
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
  iconBubble: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 20,
    lineHeight: 24,
    textAlign: 'center',
  },
  body: {
    flex: 1,
    minWidth: 0,
  },
  chevron: {
    fontSize: 22,
    lineHeight: 24,
  },
});
