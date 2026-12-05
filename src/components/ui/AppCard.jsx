import { View } from 'react-native';

import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * AppCard
 *
 * White/sage surface with the brand border and a soft shadow.
 * `padding` accepts a spacing token ("sm", "md", "lg", "xl") or a number.
 */
export function AppCard({
  children,
  padding = 'lg',
  bordered = true,
  shadow = 'subtle',
  style,
  ...rest
}) {
  const { theme } = useAppTheme();
  const paddingValue =
    typeof padding === 'number'
      ? padding
      : theme.spacing[padding] ?? theme.spacing.lg;
  const shadowStyle = shadow ? theme.shadows[shadow] : null;

  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.large,
          padding: paddingValue,
        },
        bordered
          ? { borderWidth: 1, borderColor: theme.colors.border }
          : null,
        shadowStyle,
        style,
      ]}
      {...rest}>
      {children}
    </View>
  );
}
