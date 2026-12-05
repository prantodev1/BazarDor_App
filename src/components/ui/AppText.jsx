import { Text } from 'react-native';

import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * AppText
 *
 * Single text primitive for the whole app. It applies:
 * - a typography variant from the design system
 * - a semantic theme color
 * - optional alignment
 *
 * `color` accepts a theme key ("textPrimary", "priceUp", ...) or any raw color.
 */
export function AppText({
  variant = 'bodyMedium',
  color = 'textPrimary',
  align,
  style,
  children,
  ...rest
}) {
  const { theme } = useAppTheme();
  const variantStyle = theme.typography[variant] ?? theme.typography.bodyMedium;
  const resolvedColor = color ? theme.colors[color] ?? color : theme.colors.textPrimary;

  return (
    <Text
      style={[
        variantStyle,
        { color: resolvedColor },
        align ? { textAlign: align } : null,
        style,
      ]}
      {...rest}>
      {children}
    </Text>
  );
}
