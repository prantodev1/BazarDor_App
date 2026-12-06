import { Text } from 'react-native';

import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * AppText
 *
 * Single text primitive for the whole app. It applies:
 * - a typography variant from the design system
 * - a semantic theme color
 * - optional alignment
 * - automatic localization of exact Bengali UI strings
 *
 * Only plain string children are localized. Unknown strings (including real
 * product and category names from the API) pass through untouched, so database
 * content is never auto-translated.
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
  const { t } = useTranslation();
  const variantStyle = theme.typography[variant] ?? theme.typography.bodyMedium;
  const resolvedColor = color ? theme.colors[color] ?? color : theme.colors.textPrimary;
  const content = typeof children === 'string' ? t(children) : children;

  return (
    <Text
      style={[
        variantStyle,
        { color: resolvedColor },
        align ? { textAlign: align } : null,
        style,
      ]}
      {...rest}>
      {content}
    </Text>
  );
}
