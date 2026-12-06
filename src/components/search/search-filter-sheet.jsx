import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton, AppCard, AppInput, AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { formatCount } from '@/lib/format';
import { parsePriceInput } from '@/lib/product-search';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * Bottom sheet for the filters that the real API supports: category and an
 * inclusive price range. Draft values are only applied when the user presses
 * "প্রয়োগ করুন", so an invalid range never changes the results silently.
 */
export function SearchFilterSheet({
  categories = [],
  filters,
  onClose,
  onApply,
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const [category, setCategory] = useState(filters?.category ?? 'all');
  const [minText, setMinText] = useState(filters?.min ?? '');
  const [maxText, setMaxText] = useState(filters?.max ?? '');
  const [error, setError] = useState('');

  const handleApply = () => {
    const minPrice = parsePriceInput(minText);
    const maxPrice = parsePriceInput(maxText);

    if (String(minText).trim() && minPrice === null) {
      setError('সর্বনিম্ন দামে শুধু সঠিক সংখ্যা লিখুন।');
      return;
    }

    if (String(maxText).trim() && maxPrice === null) {
      setError('সর্বোচ্চ দামে শুধু সঠিক সংখ্যা লিখুন।');
      return;
    }

    if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
      setError('সর্বনিম্ন দাম সর্বোচ্চ দামের চেয়ে বেশি হতে পারে না।');
      return;
    }

    onApply({
      category,
      min: String(minText).trim(),
      max: String(maxText).trim(),
    });
  };

  const handleReset = () => {
    setCategory('all');
    setMinText('');
    setMaxText('');
    setError('');
  };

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
          accessibilityLabel={t('ফিল্টার বন্ধ করুন')}
          onPress={onClose}
          style={styles.backdrop}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardWrap}>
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
              style={[
                styles.handle,
                { backgroundColor: theme.colors.borderStrong },
              ]}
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
                {t('ফিল্টার')}
              </AppText>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('ফিল্টার বন্ধ করুন')}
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
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: theme.layout.screenPadding,
                paddingTop: theme.spacing.lg,
                paddingBottom: theme.spacing.lg,
              }}>
              <AppText
                variant="bodySmall"
                color="textSecondary"
                style={{ fontFamily: theme.fonts.semibold }}>
                {t('ক্যাটাগরি')}
              </AppText>

              <View
                style={[
                  styles.chipWrap,
                  { marginTop: theme.spacing.sm, gap: theme.spacing.sm },
                ]}>
                <CategoryChip
                  label={t('সব')}
                  count={null}
                  selected={category === 'all'}
                  onPress={() => setCategory('all')}
                />
                {categories.map((item) => (
                  <CategoryChip
                    key={item.slug}
                    label={item.nameBn}
                    icon={item.icon}
                    count={item.count}
                    selected={category === item.slug}
                    onPress={() => setCategory(item.slug)}
                  />
                ))}
              </View>

              <AppText
                variant="bodySmall"
                color="textSecondary"
                style={{
                  marginTop: theme.spacing.xl,
                  fontFamily: theme.fonts.semibold,
                }}>
                {t('দামের সীমা')}
              </AppText>

              <View
                style={[
                  styles.priceRow,
                  { marginTop: theme.spacing.sm, gap: theme.spacing.md },
                ]}>
                <AppInput
                  label={t('সর্বনিম্ন দাম')}
                  value={minText}
                  onChangeText={(value) => {
                    setMinText(value);
                    setError('');
                  }}
                  placeholder={t('যেমন ৫০')}
                  keyboardType="numeric"
                  returnKeyType="next"
                  accessibilityLabel={t('সর্বনিম্ন দাম')}
                  style={styles.priceInput}
                />
                <AppInput
                  label={t('সর্বোচ্চ দাম')}
                  value={maxText}
                  onChangeText={(value) => {
                    setMaxText(value);
                    setError('');
                  }}
                  placeholder={t('যেমন ৫০০')}
                  keyboardType="numeric"
                  returnKeyType="done"
                  accessibilityLabel={t('সর্বোচ্চ দাম')}
                  style={styles.priceInput}
                />
              </View>

              {error ? (
                <AppText
                  variant="caption"
                  color="error"
                  style={{ marginTop: theme.spacing.sm }}
                  accessibilityLiveRegion="polite">
                  {error}
                </AppText>
              ) : (
                <AppText
                  variant="caption"
                  color="textMuted"
                  style={{ marginTop: theme.spacing.sm }}>
                  {t('ফাঁকা রাখলে দামের সীমা প্রয়োগ হবে না। বাংলা বা ইংরেজি সংখ্যা দুটোই লিখতে পারেন।')}
                </AppText>
              )}

              <View
                style={[
                  styles.actions,
                  { marginTop: theme.spacing.xl, gap: theme.spacing.sm },
                ]}>
                <AppButton
                  label={t('রিসেট')}
                  variant="ghost"
                  onPress={handleReset}
                  style={styles.actionButton}
                />
                <AppButton
                  label={t('প্রয়োগ করুন')}
                  onPress={handleApply}
                  style={styles.actionButton}
                />
              </View>

              <AppCard
                bordered={false}
                padding="md"
                style={{
                  marginTop: theme.spacing.lg,
                  backgroundColor: theme.colors.surfaceSecondary,
                }}>
                <AppText variant="caption" color="textMuted">
                  {t('ফিল্টারগুলো বর্তমানে লোড করা বাস্তব পণ্যের তথ্যের ওপর কাজ করে। ইন্টারনেট বন্ধ থাকলে আগের লোড করা তালিকা ব্যবহার হবে।')}
                </AppText>
              </AppCard>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

function CategoryChip({ label, icon, count, selected, onPress }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        typeof count === 'number'
          ? t('{label}, {count}টি পণ্য', {
              label: t(label),
              count: formatCount(count),
            })
          : t(label)
      }
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected
            ? theme.colors.primary
            : theme.colors.surfaceSecondary,
          borderColor: selected ? theme.colors.primary : theme.colors.border,
          borderRadius: theme.radius.full,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      {icon ? (
        <Text
          allowFontScaling={false}
          accessible={false}
          importantForAccessibility="no"
          style={styles.chipIcon}>
          {icon}
        </Text>
      ) : null}
      <AppText
        variant="caption"
        color={selected ? 'textInverse' : 'textPrimary'}
        style={{ fontFamily: theme.fonts.semibold }}>
        {label}
      </AppText>
      {typeof count === 'number' ? (
        <AppText
          variant="caption"
          color={selected ? 'textInverse' : 'textMuted'}>
          {` (${formatCount(count)})`}
        </AppText>
      ) : null}
    </Pressable>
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
  keyboardWrap: {
    width: '100%',
  },
  sheet: {
    width: '100%',
    maxHeight: '88%',
    overflow: 'hidden',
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
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipIcon: {
    fontSize: 13,
    marginRight: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  priceInput: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    flex: 1,
  },
});
