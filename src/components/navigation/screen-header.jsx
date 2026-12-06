import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * Shared back affordance for stack screens (category listing, product details).
 * The 40x40 target and 10px hit slop keep it comfortable on small phones.
 */
export function BackButton({ onPress, label = 'ফিরে যান', style }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(label)}
      onPress={onPress}
      hitSlop={10}
      style={({ pressed }) => [
        styles.backButton,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.full,
          opacity: pressed ? 0.6 : 1,
        },
        style,
      ]}>
      <SymbolView
        name={{
          ios: 'chevron.left',
          android: 'arrow_back',
          web: 'arrow_back',
        }}
        size={20}
        tintColor={theme.colors.textPrimary}
        fallback={
          <Text
            allowFontScaling={false}
            style={{ color: theme.colors.textPrimary, fontSize: 18 }}>
            ←
          </Text>
        }
      />
    </Pressable>
  );
}

/** Small screen header with a back button, title and optional right slot. */
export function ScreenHeader({ title, onBack, right = null, style }) {
  const { theme } = useAppTheme();

  return (
    <View
      style={[
        styles.header,
        {
          paddingHorizontal: theme.layout.screenPadding,
          paddingVertical: theme.spacing.sm,
          gap: theme.spacing.md,
        },
        style,
      ]}>
      {onBack ? <BackButton onPress={onBack} /> : null}

      <AppText
        variant="bodyLarge"
        color="textPrimary"
        numberOfLines={1}
        style={{
          flex: 1,
          minWidth: 0,
          fontFamily: theme.fonts.semibold,
        }}>
        {title}
      </AppText>

      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
