import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * BottomTabBar
 *
 * Shared visual shell for the four Bengali tabs. It is used through
 * `<TabList asChild>` so Expo Router still owns the navigation state while the
 * app fully controls the layout, safe area and styling.
 */
export function BottomTabBar({ children, style = null, ...props }) {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      {...props}
      style={[
        style,
        styles.bar,
        {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          paddingTop: theme.spacing.xs,
          paddingBottom: Math.max(insets.bottom, theme.spacing.sm),
        },
      ]}>
      <View
        style={[
          styles.inner,
          {
            maxWidth: theme.layout.maxContentWidth,
            paddingHorizontal: theme.spacing.xs,
          },
        ]}>
        {children}
      </View>
    </View>
  );
}

/**
 * A single tab button. `TabTrigger` injects `isFocused`, `onPress`,
 * `onLongPress`, `href` and `ref` when `asChild` is used.
 */
export function BottomTabButton({
  label,
  icon,
  fallbackIcon = '•',
  isFocused = false,
  ref = null,
  ...props
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { style: incomingStyle, ...rest } = props;
  const tintColor = isFocused ? theme.colors.primary : theme.colors.textMuted;

  return (
    <Pressable
      ref={ref}
      {...rest}
      accessibilityRole="tab"
      accessibilityLabel={t(label)}
      accessibilityState={{ selected: isFocused }}
      aria-selected={isFocused}
      style={({ pressed }) => [
        incomingStyle,
        styles.button,
        { opacity: pressed ? 0.6 : 1 },
      ]}>
      <View
        style={[
          styles.iconPill,
          {
            backgroundColor: isFocused
              ? theme.colors.primaryLight
              : theme.colors.transparent,
            borderRadius: theme.radius.full,
          },
        ]}>
        <SymbolView
          name={icon}
          size={22}
          tintColor={tintColor}
          fallback={
            <Text
              allowFontScaling={false}
              style={[styles.fallbackIcon, { color: tintColor }]}>
              {fallbackIcon}
            </Text>
          }
        />
      </View>

      <AppText
        variant="caption"
        color={isFocused ? 'primary' : 'textSecondary'}
        numberOfLines={2}
        align="center"
        style={{
          marginTop: 2,
          fontFamily: isFocused ? theme.fonts.semibold : theme.fonts.medium,
        }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    justifyContent: 'center',
    borderTopWidth: 1,
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  button: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  iconPill: {
    width: 48,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackIcon: {
    fontSize: 18,
    lineHeight: 22,
    textAlign: 'center',
  },
});
