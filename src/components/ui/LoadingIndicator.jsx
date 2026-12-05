import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/providers/ThemeProvider';

import { AppText } from './AppText';

/**
 * LoadingIndicator
 *
 * Theme-aware spinner with an optional Bengali label.
 * Set `fullScreen` to center it inside the current screen.
 */
export function LoadingIndicator({
  label,
  size = 'small',
  color,
  fullScreen = false,
  style,
  ...rest
}) {
  const { theme } = useAppTheme();

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label ?? 'লোড হচ্ছে'}
      style={[fullScreen ? styles.fullScreen : styles.inline, style]}
      {...rest}>
      <ActivityIndicator
        size={size}
        color={color ?? theme.colors.primary}
      />
      {label ? (
        <AppText
          variant="bodySmall"
          color="textSecondary"
          style={{ marginTop: theme.spacing.sm }}>
          {label}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  inline: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  fullScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
