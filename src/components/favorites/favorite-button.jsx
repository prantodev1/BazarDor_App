import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTranslation } from '@/i18n';
import { useFavorites } from '@/providers/FavoritesProvider';
import { useAppTheme } from '@/providers/ThemeProvider';

const SIZES = {
  sm: { button: 32, icon: 17, fontSize: 18 },
  md: { button: 40, icon: 21, fontSize: 22 },
};

/**
 * Heart toggle used on product cards, product details and the Favorites list.
 *
 * It reads the shared Favorites context, so every heart on every screen stays
 * synchronized without prop drilling. The button is independent of the
 * surrounding card press target; `stopPropagation` keeps a heart tap from also
 * opening the product details.
 */
export function FavoriteButton({
  productId,
  productName = 'পণ্য',
  size = 'sm',
  style,
  onToggle,
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(productId);
  const metrics = SIZES[size] ?? SIZES.sm;
  const localizedName = t(productName);

  const handlePress = (event) => {
    event?.stopPropagation?.();
    toggleFavorite(productId);
    onToggle?.(!active);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        active
          ? t('{name} পছন্দের তালিকা থেকে সরান', { name: localizedName })
          : t('{name} পছন্দের তালিকায় যোগ করুন', { name: localizedName })
      }
      accessibilityHint={t('পছন্দের তালিকা পরিবর্তন করে')}
      accessibilityState={{ selected: active }}
      hitSlop={8}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        {
          width: metrics.button,
          height: metrics.button,
          borderRadius: theme.radius.full,
          backgroundColor: active
            ? theme.colors.primaryLight
            : theme.colors.surface,
          borderColor: active ? theme.colors.primary : theme.colors.border,
          opacity: pressed ? 0.65 : 1,
        },
        style,
      ]}>
      <SymbolView
        name={{
          ios: active ? 'heart.fill' : 'heart',
          android: active ? 'favorite' : 'favorite_border',
          web: active ? 'favorite' : 'favorite_border',
        }}
        size={metrics.icon}
        tintColor={active ? theme.colors.primary : theme.colors.textMuted}
        fallback={
          <Text
            allowFontScaling={false}
            style={{
              color: active ? theme.colors.primary : theme.colors.textMuted,
              fontSize: metrics.fontSize,
              lineHeight: metrics.fontSize + 2,
              textAlign: 'center',
            }}>
            {active ? '♥' : '♡'}
          </Text>
        }
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
