import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogo } from '@/components/brand/BrandLogo';
import { ScreenHeader } from '@/components/navigation/screen-header';
import { MenuRow } from '@/components/profile/menu-row';
import {
  GITHUB_URL,
  getAppVersion,
  WEBSITE_URL,
} from '@/components/profile/profile-screen';
import { AppCard, AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { API_BASE_URL } from '@/services/bazardor-api';
import { useAppTheme } from '@/providers/ThemeProvider';

/** About screen with only verified project and data-source information. */
export function AboutScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const version = getAppVersion();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/profile');
    }
  };

  const openUrl = useCallback(async (url) => {
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch (error) {
      console.warn('Bazar Dor: could not open external link.', error);
      Alert.alert(
        t('লিংক খোলা যায়নি'),
        t('ব্রাউজার খুলতে সমস্যা হয়েছে। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।')
      );
    }
  }, [t]);

  return (
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title={t('অ্যাপ সম্পর্কে')} onBack={handleBack} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: theme.layout.screenPadding,
          paddingTop: theme.spacing.sm,
          paddingBottom: theme.layout.sectionGap,
        }}>
        <View style={styles.content}>
          <AppCard padding="xl" style={styles.hero}>
            <BrandLogo size={84} />
            <AppText
              variant="heading1"
              color="textPrimary"
              align="center"
              style={{ marginTop: theme.spacing.md }}>
              {t('বাজার দর')}
            </AppText>
            <AppText
              variant="bodyMedium"
              color="textSecondary"
              align="center"
              style={{ marginTop: theme.spacing.xs }}>
              {t('প্রতিদিনের বাজারদর, হাতের মুঠোয়')}
            </AppText>
            <AppText
              variant="bodySmall"
              color="textMuted"
              align="center"
              style={{ marginTop: theme.spacing.md }}>
              {t('বাংলাদেশের নিত্যপ্রয়োজনীয় পণ্যের আজকের বাজারদর দেখার একটি সহজ, বাংলা-প্রথম মোবাইল অ্যাপ।')}
            </AppText>
            <View
              style={[
                styles.versionPill,
                {
                  backgroundColor: theme.colors.surfaceSecondary,
                  borderRadius: theme.radius.full,
                  marginTop: theme.spacing.md,
                },
              ]}>
              <AppText variant="caption" color="textSecondary">
                {t('সংস্করণ {version}', { version })}
              </AppText>
            </View>
          </AppCard>

          <AppText
            variant="bodySmall"
            color="textSecondary"
            style={{
              marginTop: theme.layout.sectionGap,
              marginBottom: theme.spacing.sm,
              fontFamily: theme.fonts.semibold,
            }}>
            {t('ডেটা ও প্রকল্প')}
          </AppText>

          <View style={{ gap: theme.spacing.sm }}>
            <AppCard padding="md">
              <AppText
                variant="bodyMedium"
                color="textPrimary"
                style={{ fontFamily: theme.fonts.semibold }}>
                {t('ডেটা সূত্র')}
              </AppText>
              <AppText
                variant="caption"
                color="textMuted"
                style={{ marginTop: 2 }}>
                {API_BASE_URL}
              </AppText>
              <AppText
                variant="caption"
                color="textMuted"
                style={{ marginTop: theme.spacing.xs }}>
                {t('পণ্য, ক্যাটাগরি ও বাজারদর সরাসরি Bazar Dor API থেকে আসে। অ্যাপে কোনো পণ্য বা দাম নিজে থেকে তৈরি করা হয় না।')}
              </AppText>
            </AppCard>

            <MenuRow
              icon="🌐"
              title={t('ওয়েবসাইট')}
              subtitle={WEBSITE_URL}
              external
              onPress={() => openUrl(WEBSITE_URL)}
            />

            <MenuRow
              icon="🐙"
              title={t('ডেভেলপার')}
              subtitle={t('prantodev1 · GitHub রিপোজিটরি')}
              external
              onPress={() => openUrl(GITHUB_URL)}
            />
          </View>

          <AppText
            variant="bodySmall"
            color="textSecondary"
            style={{
              marginTop: theme.layout.sectionGap,
              marginBottom: theme.spacing.sm,
              fontFamily: theme.fonts.semibold,
            }}>
            {t('গোপনীয়তা')}
          </AppText>

          <AppCard padding="md">
            <AppText variant="bodySmall" color="textSecondary">
              {t('অ্যাপটি কোনো লগইন, ব্যক্তিগত প্রোফাইল বা লোকেশন সংগ্রহ করে না। পছন্দের পণ্য, সার্চ ইতিহাস ও থিম পছন্দ শুধু আপনার ডিভাইসে সংরক্ষিত থাকে। এই তথ্য কোনো সার্ভারে পাঠানো হয় না।')}
            </AppText>
            <AppText
              variant="caption"
              color="textMuted"
              style={{ marginTop: theme.spacing.sm }}>
              {t('এই সংস্করণে আলাদা অনলাইন প্রাইভেসি পলিসি পেজ নেই, তাই কোনো অনুমানভিত্তিক লিংক দেখানো হচ্ছে না।')}
            </AppText>
          </AppCard>

          <AppText
            variant="caption"
            color="textMuted"
            align="center"
            style={{ marginTop: theme.layout.sectionGap }}>
            {t('এটি মূল Bazar Dor ওয়েবসাইটের মোবাইল অ্যাপ সংস্করণ। মূল ওয়েবসাইট বা ব্যাকএন্ডের কোনো পরিবর্তন করা হয়নি।')}
          </AppText>
        </View>
      </ScrollView>
    </SafeAreaView>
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
  hero: {
    alignItems: 'center',
  },
  versionPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
});
