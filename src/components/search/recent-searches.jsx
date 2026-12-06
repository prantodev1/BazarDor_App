import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * Recent search terms stored on the device.
 *
 * Each chip has a separate delete target so removing one term does not trigger
 * a new search. "সব মুছুন" asks for confirmation first.
 */
export function RecentSearches({ history, onSelect, onRemove, onClear }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  if (!history || history.length === 0) {
    return null;
  }

  const handleClear = () => {
    Alert.alert(
      t('সার্চ ইতিহাস মুছবেন?'),
      t('সাম্প্রতিক সব সার্চ এই ডিভাইস থেকে মুছে যাবে।'),
      [
        { text: t('বাতিল'), style: 'cancel' },
        { text: t('সব মুছুন'), style: 'destructive', onPress: onClear },
      ]
    );
  };

  return (
    <View
      style={{
        paddingHorizontal: theme.layout.screenPadding,
        marginTop: theme.spacing.lg,
      }}>
      <View style={styles.header}>
        <AppText
          variant="bodySmall"
          color="textSecondary"
          style={{ fontFamily: theme.fonts.semibold }}>
          {t('সাম্প্রতিক সার্চ')}
        </AppText>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('সব সার্চ ইতিহাস মুছুন')}
          onPress={handleClear}
          hitSlop={8}
          style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}>
          <AppText variant="caption" color="primary">
            {t('সব মুছুন')}
          </AppText>
        </Pressable>
      </View>

      <View style={[styles.chips, { marginTop: theme.spacing.sm }]}>
        {history.map((term) => (
          <View
            key={term}
            style={[
              styles.chip,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.full,
              },
            ]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('{term} আবার সার্চ করুন', { term })}
              onPress={() => onSelect(term)}
              style={({ pressed }) => [
                styles.chipLabel,
                { opacity: pressed ? 0.6 : 1 },
              ]}>
              <Text
                allowFontScaling={false}
                accessible={false}
                importantForAccessibility="no"
                style={[styles.clock, { color: theme.colors.textMuted }]}>
                ◷
              </Text>
              <AppText variant="caption" color="textPrimary">
                {term}
              </AppText>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('{term} সার্চ ইতিহাস থেকে মুছুন', { term })}
              onPress={() => onRemove(term)}
              hitSlop={8}
              style={({ pressed }) => [
                styles.removeButton,
                { opacity: pressed ? 0.5 : 1 },
              ]}>
              <Text
                allowFontScaling={false}
                style={[styles.removeIcon, { color: theme.colors.textMuted }]}>
                ✕
              </Text>
            </Pressable>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingLeft: 10,
    paddingRight: 4,
    paddingVertical: 5,
  },
  chipLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clock: {
    fontSize: 13,
    marginRight: 5,
  },
  removeButton: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  removeIcon: {
    fontSize: 11,
  },
});
