import { StyleSheet, View } from 'react-native';

import { BrandLogo } from '@/components/brand/BrandLogo';
import { AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * Compact Home header.
 *
 * No notification icon: the app has no notifications destination in Phase 04,
 * so showing a bell would be misleading.
 */
export function HomeHeader() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View
      style={[
        styles.root,
        {
          paddingHorizontal: theme.layout.screenPadding,
          paddingTop: theme.spacing.sm,
        },
      ]}>
      <BrandLogo size={42} />

      <View style={[styles.text, { marginLeft: theme.spacing.md }]}>
        <AppText
          variant="heading3"
          color="textPrimary"
          numberOfLines={1}
          accessibilityRole="header">
          {t('বাজার দর')}
        </AppText>

        <AppText
          variant="bodySmall"
          color="textSecondary"
          numberOfLines={1}
          style={{ marginTop: 2 }}>
          {t('আজকের বাজারদর দেখুন')}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
});
