import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppInput } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * HomeSearchBar
 *
 * Prominent search field. Submitting navigates to the Phase 07 `/search`
 * screen (with the typed term when present); clearing only resets the local
 * text field.
 */
export function HomeSearchBar({ value, onChangeText, onSubmit }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const handleClear = () => {
    onChangeText?.('');
  };

  return (
    <View
      style={[
        styles.root,
        {
          paddingHorizontal: theme.layout.screenPadding,
          marginTop: theme.spacing.lg,
        },
      ]}>
      <AppInput
        value={value}
        onChangeText={onChangeText}
        placeholder={t('পণ্য খুঁজুন...')}
        accessibilityLabel={t('পণ্য খুঁজুন')}
        leftIcon={
          <Text
            allowFontScaling={false}
            accessible={false}
            importantForAccessibility="no"
            style={styles.icon}>
            🔍
          </Text>
        }
        rightIcon={
          value ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('সার্চ বাতিল করুন')}
              onPress={handleClear}
              hitSlop={10}
              style={({ pressed }) => [
                styles.clearButton,
                {
                  backgroundColor: theme.colors.surfaceSecondary,
                  borderRadius: theme.radius.full,
                  opacity: pressed ? 0.65 : 1,
                },
              ]}>
              <Text
                allowFontScaling={false}
                style={[styles.clearIcon, { color: theme.colors.textSecondary }]}>
                ✕
              </Text>
            </Pressable>
          ) : null
        }
        returnKeyType="search"
        onSubmitEditing={() => onSubmit?.()}
        autoCapitalize="none"
        autoCorrect={false}
        inputStyle={styles.input}
        fieldStyle={{ borderRadius: theme.radius.full }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
  },
  input: {
    fontSize: 16,
  },
  icon: {
    fontSize: 16,
  },
  clearButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearIcon: {
    fontSize: 13,
    lineHeight: 16,
    textAlign: 'center',
  },
});
