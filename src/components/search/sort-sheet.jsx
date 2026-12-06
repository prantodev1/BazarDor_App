import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { SORT_OPTIONS } from '@/lib/product-search';
import { useAppTheme } from '@/providers/ThemeProvider';

/** Bottom sheet for the verified price/name sort options. */
export function SortSheet({ sortKey, onClose, onSelect }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent>
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('সাজানোর তালিকা বন্ধ করুন')}
          onPress={onClose}
          style={styles.backdrop}
        />

        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.colors.surface,
              borderTopLeftRadius: theme.radius.extraLarge,
              borderTopRightRadius: theme.radius.extraLarge,
              paddingBottom: Math.max(insets.bottom, theme.spacing.lg),
            },
          ]}>
          <View
            style={[styles.handle, { backgroundColor: theme.colors.borderStrong }]}
          />

          <View
            style={[
              styles.header,
              {
                paddingHorizontal: theme.layout.screenPadding,
                paddingTop: theme.spacing.sm,
              },
            ]}>
            <AppText
              variant="heading3"
              color="textPrimary"
              accessibilityRole="header">
              {t('সাজান')}
            </AppText>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('সাজানোর তালিকা বন্ধ করুন')}
              onPress={onClose}
              hitSlop={10}
              style={({ pressed }) => [
                styles.closeButton,
                {
                  backgroundColor: theme.colors.surfaceSecondary,
                  borderRadius: theme.radius.full,
                  opacity: pressed ? 0.6 : 1,
                },
              ]}>
              <Text
                allowFontScaling={false}
                style={{ color: theme.colors.textSecondary, fontSize: 15 }}>
                ✕
              </Text>
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: theme.layout.screenPadding,
              paddingTop: theme.spacing.md,
              paddingBottom: theme.spacing.lg,
            }}>
            {SORT_OPTIONS.map((option) => {
              const selected = option.key === sortKey;

              return (
                <Pressable
                  key={option.key}
                  accessibilityRole="radio"
                  accessibilityLabel={t(option.label)}
                  accessibilityState={{ selected }}
                  onPress={() => onSelect(option.key)}
                  style={({ pressed }) => [
                    styles.option,
                    {
                      borderBottomColor: theme.colors.border,
                      opacity: pressed ? 0.65 : 1,
                    },
                  ]}>
                  <View
                    style={[
                      styles.radio,
                      {
                        borderColor: selected
                          ? theme.colors.primary
                          : theme.colors.borderStrong,
                        borderRadius: theme.radius.full,
                      },
                    ]}>
                    {selected ? (
                      <View
                        style={[
                          styles.radioDot,
                          {
                            backgroundColor: theme.colors.primary,
                            borderRadius: theme.radius.full,
                          },
                        ]}
                      />
                    ) : null}
                  </View>

                  <AppText
                    variant="bodyMedium"
                    color="textPrimary"
                    style={{ flex: 1 }}>
                    {option.label}
                  </AppText>

                  {selected ? (
                    <AppText variant="caption" color="primary">
                      {t('নির্বাচিত')}
                    </AppText>
                  ) : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  sheet: {
    width: '100%',
    maxHeight: '80%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 8,
    opacity: 0.5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  radio: {
    width: 22,
    height: 22,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 10,
    height: 10,
  },
});
