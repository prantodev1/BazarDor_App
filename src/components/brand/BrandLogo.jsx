import { StyleSheet, Text, View } from 'react-native';

import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * BrandLogo
 *
 * The website logo is the 🛒 mark inside a green rounded square
 * (Navbar.tsx: h-12 w-12 rounded-2xl bg-green-700). This component keeps that
 * exact treatment so the app and the website share one identity.
 */
export function BrandLogo({ size = 48, style, accessibilityLabel = 'বাজার দর লোগো' }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t(accessibilityLabel)}
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size / 3),
          backgroundColor: theme.colors.primary,
        },
        style,
      ]}>
      <Text
        allowFontScaling={false}
        style={{
          fontSize: Math.round(size * 0.5),
          lineHeight: Math.round(size * 0.62),
          textAlign: 'center',
          includeFontPadding: false,
        }}>
        🛒
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
