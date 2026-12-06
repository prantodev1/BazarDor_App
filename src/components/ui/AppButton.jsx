import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

import { AppText } from './AppText';

const HEIGHTS = {
  sm: 44,
  md: 48,
  lg: 56,
};

/**
 * AppButton
 *
 * Variants: primary | secondary | outline | ghost
 * Supports loading, disabled, icons and full-width layouts.
 */
export function AppButton({
  label,
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon = null,
  iconPosition = 'left',
  fullWidth = false,
  onPress,
  style,
  labelStyle,
  accessibilityLabel,
  ...rest
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const isDisabled = disabled || loading;
  const content = label ?? children;
  const variantStyles = getVariantStyles(theme, variant);
  const indicatorColor =
    variant === 'primary' ? theme.colors.textInverse : theme.colors.primary;
  const resolvedAccessibilityLabel =
    typeof accessibilityLabel === 'string' ? t(accessibilityLabel) : accessibilityLabel;
  const textLabel =
    typeof content === 'string'
      ? t(content)
      : typeof accessibilityLabel === 'string'
        ? resolvedAccessibilityLabel
        : undefined;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={resolvedAccessibilityLabel ?? textLabel}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={isDisabled ? undefined : onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: HEIGHTS[size] ?? HEIGHTS.md,
          borderRadius: theme.radius.medium,
          paddingHorizontal: theme.spacing.xl,
        },
        fullWidth ? styles.fullWidth : null,
        variantStyles.container,
        pressed && !isDisabled ? variantStyles.pressed : null,
        isDisabled ? styles.disabled : null,
        typeof style === 'function' ? style({ pressed }) : style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={indicatorColor} size="small" />
      ) : (
        <View style={[styles.content, { gap: theme.spacing.sm }]}>
          {icon && iconPosition === 'left' ? (
            <View style={styles.icon}>{icon}</View>
          ) : null}

          {typeof content === 'string' ? (
            <AppText
              variant="button"
              color={variantStyles.labelColor}
              style={labelStyle}
              numberOfLines={1}>
              {content}
            </AppText>
          ) : (
            content
          )}

          {icon && iconPosition === 'right' ? (
            <View style={styles.icon}>{icon}</View>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

function getVariantStyles(theme, variant) {
  switch (variant) {
    case 'secondary':
      return {
        container: { backgroundColor: theme.colors.primaryLight },
        pressed: { backgroundColor: theme.colors.border },
        labelColor: 'primaryDark',
      };
    case 'outline':
      return {
        container: {
          backgroundColor: theme.colors.transparent,
          borderWidth: 1,
          borderColor: theme.colors.primary,
        },
        pressed: { backgroundColor: theme.colors.primaryLight },
        labelColor: 'primary',
      };
    case 'ghost':
      return {
        container: { backgroundColor: theme.colors.transparent },
        pressed: { backgroundColor: theme.colors.primaryLight },
        labelColor: 'primary',
      };
    case 'primary':
    default:
      return {
        container: { backgroundColor: theme.colors.primary },
        pressed: { backgroundColor: theme.colors.primaryDark },
        labelColor: 'textInverse',
      };
  }
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
});
