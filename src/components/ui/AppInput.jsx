import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

import { AppText } from './AppText';

/**
 * AppInput
 *
 * Label + input + error message, with optional left/right icons.
 * Focus, disabled and error states all use the design-system colors.
 */
export function AppInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  disabled = false,
  leftIcon = null,
  rightIcon = null,
  multiline = false,
  style,
  inputStyle,
  onFocus,
  onBlur,
  accessibilityLabel,
  fieldStyle,
  ...rest
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const [focused, setFocused] = useState(false);
  const hasError = Boolean(error);
  const localizedLabel = typeof label === 'string' ? t(label) : label;
  const localizedPlaceholder =
    typeof placeholder === 'string' ? t(placeholder) : placeholder;
  const localizedError = typeof error === 'string' ? t(error) : error;
  const localizedAccessibilityLabel =
    typeof accessibilityLabel === 'string'
      ? t(accessibilityLabel)
      : accessibilityLabel;

  const borderColor = hasError
    ? theme.colors.error
    : focused
      ? theme.colors.primary
      : theme.colors.border;

  const handleFocus = (event) => {
    setFocused(true);
    onFocus?.(event);
  };

  const handleBlur = (event) => {
    setFocused(false);
    onBlur?.(event);
  };

  return (
    <View style={[styles.container, style]}>
      {localizedLabel ? (
        <AppText
          variant="bodySmall"
          color={hasError ? 'error' : 'textSecondary'}
          style={[styles.label, { marginBottom: theme.spacing.xs + 2 }]}>
          {localizedLabel}
        </AppText>
      ) : null}

      <View
        style={[
          styles.field,
          {
            minHeight: theme.layout.inputHeight,
            backgroundColor: disabled
              ? theme.colors.surfaceSecondary
              : theme.colors.surface,
            borderColor,
            borderRadius: theme.radius.medium,
            paddingHorizontal: theme.spacing.md,
          },
          fieldStyle,
        ]}>
        {leftIcon ? (
          <View pointerEvents="none" style={{ marginRight: theme.spacing.sm }}>
            {leftIcon}
          </View>
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={localizedPlaceholder}
          placeholderTextColor={theme.colors.textMuted}
          editable={!disabled}
          multiline={multiline}
          selectionColor={theme.colors.primary}
          cursorColor={theme.colors.primary}
          accessibilityLabel={localizedAccessibilityLabel ?? localizedLabel ?? localizedPlaceholder}
          accessibilityState={{ disabled }}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[
            styles.input,
            {
              color: theme.colors.textPrimary,
              fontFamily: theme.typography.bodyLarge.fontFamily,
              fontSize: theme.typography.bodyLarge.fontSize,
              lineHeight: theme.typography.bodyLarge.lineHeight,
            },
            multiline ? styles.multilineInput : null,
            inputStyle,
          ]}
          {...rest}
        />

        {rightIcon ? (
          <View style={{ marginLeft: theme.spacing.sm }}>{rightIcon}</View>
        ) : null}
      </View>

      {hasError ? (
        <AppText
          variant="caption"
          color="error"
          style={[styles.error, { marginTop: theme.spacing.xs + 2 }]}
          accessibilityLiveRegion="polite">
          {localizedError}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  input: {
    flex: 1,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  multilineInput: {
    minHeight: 88,
    textAlignVertical: 'top',
    paddingTop: 12,
    paddingBottom: 12,
  },
  label: {
    // Spacing is applied inline from the theme.
  },
  error: {
    // Spacing is applied inline from the theme.
  },
});
