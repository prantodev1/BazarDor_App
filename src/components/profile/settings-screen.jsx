import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/navigation/screen-header';
import { AppCard, AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { clearSearchHistoryStorage } from '@/lib/search-history-storage';
import { useAppTheme } from '@/providers/ThemeProvider';

const THEME_OPTIONS = [
  {
    key: 'light',
    icon: '☀️',
    label: 'হালকা',
    description: 'সবসময় উজ্জ্বল সবুজ-সাদা থিম',
  },
  {
    key: 'dark',
    icon: '🌙',
    label: 'গাঢ়',
    description: 'কম আলোতে চোখের আরামের জন্য',
  },
  {
    key: 'system',
    icon: '⚙️',
    label: 'সিস্টেম ডিফল্ট',
    description: 'ফোনের ডার্ক/লাইট সেটিং অনুসরণ করে',
  },
];

const LANGUAGE_OPTIONS = [
  {
    key: 'bn',
    icon: 'অ',
    label: 'বাংলা',
    description: 'অ্যাপের ডিফল্ট ভাষা',
  },
  {
    key: 'en',
    icon: 'A',
    label: 'English',
    description: 'অ্যাপটি ইংরেজিতে ব্যবহার করুন',
  },
];

/** Functional settings: persisted theme + language and local search history. */
export function SettingsScreen() {
  const { theme, preference, setPreference } = useAppTheme();
  const { language, setLanguage, t } = useTranslation();
  const router = useRouter();
  const [historyStatus, setHistoryStatus] = useState(null);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/profile');
    }
  };

  const handleClearHistory = () => {
    Alert.alert(
      t('সার্চ ইতিহাস মুছবেন?'),
      t('সাম্প্রতিক সব সার্চ এই ডিভাইস থেকে মুছে যাবে।'),
      [
        { text: t('বাতিল'), style: 'cancel' },
        {
          text: t('সব মুছুন'),
          style: 'destructive',
          onPress: async () => {
            const ok = await clearSearchHistoryStorage();
            setHistoryStatus(ok ? 'success' : 'error');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title={t('সেটিংস')} onBack={handleBack} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: theme.layout.screenPadding,
          paddingTop: theme.spacing.sm,
          paddingBottom: theme.layout.sectionGap,
        }}>
        <View style={styles.content}>
          <AppText
            variant="bodySmall"
            color="textSecondary"
            style={{ fontFamily: theme.fonts.semibold }}>
            {t('থিম')}
          </AppText>

          <AppText
            variant="caption"
            color="textMuted"
            style={{ marginTop: theme.spacing.xs, marginBottom: theme.spacing.sm }}>
            {t('থিম পরিবর্তন সাথে সাথে পুরো অ্যাপে প্রয়োগ হয় এবং পরের বার অ্যাপ খুললেও থাকবে।')}
          </AppText>

          <View style={{ gap: theme.spacing.sm }}>
            {THEME_OPTIONS.map((option) => (
              <ThemeOption
                key={option.key}
                option={option}
                selected={preference === option.key}
                onPress={() => setPreference(option.key)}
                t={t}
              />
            ))}
          </View>

          <AppText
            variant="bodySmall"
            color="textSecondary"
            style={{
              marginTop: theme.layout.sectionGap,
              fontFamily: theme.fonts.semibold,
            }}>
            {t('ভাষা')}
          </AppText>

          <AppText
            variant="caption"
            color="textMuted"
            style={{ marginTop: theme.spacing.xs, marginBottom: theme.spacing.sm }}>
            {t('ভাষা পরিবর্তন সাথে সাথে পুরো অ্যাপে প্রয়োগ হয় এবং পরের বার অ্যাপ খুললেও থাকবে।')}
          </AppText>

          <View style={{ gap: theme.spacing.sm }}>
            {LANGUAGE_OPTIONS.map((option) => (
              <LanguageOption
                key={option.key}
                option={option}
                selected={language === option.key}
                onPress={() => setLanguage(option.key)}
                t={t}
              />
            ))}
          </View>

          <AppText
            variant="bodySmall"
            color="textSecondary"
            style={{
              marginTop: theme.layout.sectionGap,
              fontFamily: theme.fonts.semibold,
            }}>
            {t('তথ্য')}
          </AppText>

          <AppCard padding="md" style={{ marginTop: theme.spacing.sm }}>
            <AppText variant="bodyMedium" color="textPrimary">
              {t('সার্চ ইতিহাস')}
            </AppText>
            <AppText
              variant="caption"
              color="textMuted"
              style={{ marginTop: 2 }}>
              {t('সাম্প্রতিক সার্চগুলো শুধু এই ডিভাইসে সংরক্ষিত থাকে।')}
            </AppText>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('সার্চ ইতিহাস মুছুন')}
              onPress={handleClearHistory}
              style={({ pressed }) => [
                styles.clearButton,
                {
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.medium,
                  marginTop: theme.spacing.md,
                  opacity: pressed ? 0.65 : 1,
                },
              ]}>
              <AppText variant="bodySmall" color="error">
                {t('সার্চ ইতিহাস মুছুন')}
              </AppText>
            </Pressable>

            {historyStatus ? (
              <AppText
                variant="caption"
                color={historyStatus === 'success' ? 'success' : 'error'}
                style={{ marginTop: theme.spacing.sm }}
                accessibilityLiveRegion="polite">
                {historyStatus === 'success'
                  ? t('সার্চ ইতিহাস মুছে ফেলা হয়েছে।')
                  : t('সার্চ ইতিহাস মুছতে পারেনি। আবার চেষ্টা করুন।')}
              </AppText>
            ) : null}
          </AppCard>

          <AppCard
            padding="md"
            bordered={false}
            style={{
              marginTop: theme.layout.sectionGap,
              backgroundColor: theme.colors.surfaceSecondary,
            }}>
            <AppText variant="caption" color="textMuted">
              {t('অ্যাপটি কোনো অ্যাকাউন্ট, লোকেশন বা ব্যক্তিগত তথ্য সংগ্রহ করে না। পছন্দের তালিকা, সার্চ ইতিহাস ও থিম পছন্দ শুধু আপনার ডিভাইসে থাকে।')}
            </AppText>
          </AppCard>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ThemeOption({ option, selected, onPress, t }) {
  const { theme } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={`${t(option.label)}, ${t(option.description)}`}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
      <AppCard
        padding="md"
        style={[
          styles.themeRow,
          selected
            ? { borderColor: theme.colors.primary, borderWidth: 2 }
            : null,
        ]}>
        <Text
          allowFontScaling={false}
          accessible={false}
          importantForAccessibility="no"
          style={styles.themeIcon}>
          {option.icon}
        </Text>

        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText
            variant="bodyMedium"
            color="textPrimary"
            style={{ fontFamily: theme.fonts.semibold }}>
            {t(option.label)}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {t(option.description)}
          </AppText>
        </View>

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
      </AppCard>
    </Pressable>
  );
}

function LanguageOption({ option, selected, onPress, t }) {
  const { theme } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={`${t(option.label)}, ${t(option.description)}`}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
      <AppCard
        padding="md"
        style={[
          styles.themeRow,
          selected
            ? { borderColor: theme.colors.primary, borderWidth: 2 }
            : null,
        ]}>
        <Text
          allowFontScaling={false}
          accessible={false}
          importantForAccessibility="no"
          style={styles.languageIcon}>
          {option.icon}
        </Text>

        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText
            variant="bodyMedium"
            color="textPrimary"
            style={{ fontFamily: theme.fonts.semibold }}>
            {t(option.label)}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {t(option.description)}
          </AppText>
        </View>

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
      </AppCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  themeIcon: {
    fontSize: 22,
    lineHeight: 26,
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
  languageIcon: {
    width: 26,
    fontSize: 20,
    lineHeight: 24,
    textAlign: 'center',
  },
  clearButton: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
