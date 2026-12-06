import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogo } from '@/components/brand/BrandLogo';
import { MenuRow } from '@/components/profile/menu-row';
import { AppCard, AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

export const WEBSITE_URL = 'https://my-bazardor-app.vercel.app/';
export const GITHUB_URL = 'https://github.com/prantodev1/b14-a7-bazardor-app';

export function getAppVersion() {
  return Constants.expoConfig?.version ?? '1.0.0';
}

/**
 * Profile tab.
 *
 * There is deliberately no fake account or user data. The screen only presents
 * verified app information, real navigation targets and the project website.
 */
export function ProfileScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const version = getAppVersion();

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
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: theme.layout.screenPadding,
          paddingTop: theme.spacing.lg,
          paddingBottom: theme.layout.sectionGap,
        }}>
        <View style={styles.content}>
          <AppText
            variant="heading1"
            color="textPrimary"
            accessibilityRole="header">
            প্রোফাইল
          </AppText>

          <AppText
            variant="bodyMedium"
            color="textSecondary"
            style={{ marginTop: theme.spacing.xs }}>
            অ্যাপের তথ্য ও পছন্দসমূহ
          </AppText>

          <AppCard padding="xl" style={[styles.hero, { marginTop: theme.spacing.lg }]}>
            <BrandLogo size={84} />

            <AppText
              variant="heading1"
              color="textPrimary"
              align="center"
              style={{ marginTop: theme.spacing.md }}>
              বাজার দর
            </AppText>

            <AppText
              variant="bodyMedium"
              color="textSecondary"
              align="center"
              style={{ marginTop: theme.spacing.xs }}>
              প্রতিদিনের বাজারদর, হাতের মুঠোয়
            </AppText>

            <AppText
              variant="bodySmall"
              color="textMuted"
              align="center"
              style={{ marginTop: theme.spacing.md }}>
              আজকের বাজারের দাম এক নজরে দেখুন, ক্যাটাগরি ও পণ্য খুঁজুন এবং পছন্দের
              পণ্য এই ডিভাইসে সংরক্ষণ করুন।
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
            অ্যাপ
          </AppText>

          <View style={{ gap: theme.spacing.sm }}>
            <MenuRow
              icon="⚙"
              title="সেটিংস"
              subtitle="থিম, ভাষা ও সার্চ ইতিহাস"
              onPress={() => router.push('/settings')}
            />
            <MenuRow
              icon="ℹ"
              title="অ্যাপ সম্পর্কে"
              subtitle="সংস্করণ, ডেটা সূত্র ও ডেভেলপার"
              onPress={() => router.push('/about')}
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
            লিংক
          </AppText>

          <View style={{ gap: theme.spacing.sm }}>
            <MenuRow
              icon="🌐"
              title="ওয়েবসাইট"
              subtitle="my-bazardor-app.vercel.app"
              external
              onPress={() => openUrl(WEBSITE_URL)}
            />
            <MenuRow
              icon="🐙"
              title="GitHub রিপোজিটরি"
              subtitle="প্রকল্পের সোর্স কোড"
              external
              onPress={() => openUrl(GITHUB_URL)}
            />
          </View>

          <AppText
            variant="caption"
            color="textMuted"
            align="center"
            style={{ marginTop: theme.layout.sectionGap }}>
            এই অ্যাপে কোনো অ্যাকাউন্ট বা ব্যক্তিগত তথ্য প্রয়োজন হয় না।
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
