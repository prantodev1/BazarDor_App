import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

const REMOTE_IMAGE = /^https?:\/\//i;

/**
 * Product artwork.
 *
 * The current Bazar Dor API stores emoji in `image`, but the field is treated
 * as a possible remote URL too. A failed image request falls back to the emoji
 * (or the category icon) instead of leaving a broken box.
 */
export function ProductImage({
  image,
  fallback = '🛒',
  width = 48,
  height = 48,
  emojiSize = 24,
  backgroundColor,
  style,
  accessibilityLabel = 'পণ্যের ছবি',
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const [failedUrl, setFailedUrl] = useState(null);

  const isRemote = typeof image === 'string' && REMOTE_IMAGE.test(image);
  const showRemote = isRemote && failedUrl !== image;
  const emoji =
    typeof image === 'string' && image && !isRemote ? image : fallback || '🛒';

  return (
    <View
      style={[
        styles.container,
        {
          width,
          height,
          backgroundColor: backgroundColor ?? theme.colors.surfaceSecondary,
          borderRadius: theme.radius.medium,
        },
        style,
      ]}>
      {showRemote ? (
        <Image
          source={{ uri: image }}
          style={StyleSheet.absoluteFill}
          contentFit="contain"
          accessibilityLabel={t(accessibilityLabel)}
          onError={() => setFailedUrl(image)}
        />
      ) : (
        <Text
          allowFontScaling={false}
          style={[
            styles.emoji,
            { fontSize: emojiSize, lineHeight: Math.round(emojiSize * 1.25) },
          ]}>
          {emoji}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  emoji: {
    textAlign: 'center',
    includeFontPadding: false,
  },
});
