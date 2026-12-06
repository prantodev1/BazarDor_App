import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogo } from '@/components/brand/BrandLogo';
import { MenuRow } from '@/components/profile/menu-row';
import { AppButton, AppCard, AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useAuth } from '@/providers/AuthProvider';
import { useAppTheme } from '@/providers/ThemeProvider';

export const WEBSITE_URL = 'https://my-bazardor-app.vercel.app/';
export const GITHUB_URL = 'https://github.com/prantodev1/b14-a7-bazardor-app';

export function getAppVersion() {
  return Constants.expoConfig?.version ?? '1.0.0';
}

/**
 * Profile tab.
 *
 * Account state comes only from the real auth backend (AuthProvider). Until
 * an auth backend is configured the screen says so honestly and offers the
 * login/register routes, which explain the same — no on-device fake user.
 */
export function ProfileScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { status, user, configured, busy, error, logout } = useAuth();
  const router = useRouter();
  const version = getAppVersion();

  const handleLogout = useCallback(async () => {
    // Clearing the session flips AuthProvider to "guest"; the root
    // auth gate in _layout then redirects to /login automatically.
    await logout();
  }, [logout]);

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
            {t('প্রোফাইল')}
          </AppText>

          <AppText
            variant="bodyMedium"
            color="textSecondary"
            style={{ marginTop: theme.spacing.xs }}>
            {t('অ্যাপের তথ্য ও পছন্দসমূহ')}
          </AppText>

          <AppCard padding="xl" style={[styles.hero, { marginTop: theme.spacing.lg }]}>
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
              {t('আজকের বাজারের দাম এক নজরে দেখুন, ক্যাটাগরি ও পণ্য খুঁজুন এবং পছন্দের পণ্য এই ডিভাইসে সংরক্ষণ করুন।')}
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
            {t('অ্যাকাউন্ট')}
          </AppText>

          {status === 'authenticated' && user ? (
            <AppCard padding="md">
              <AppText
                variant="bodyMedium"
                color="textPrimary"
                style={{ fontFamily: theme.fonts.semibold }}>
                {user.name || t('আপনার অ্যাকাউন্ট')}
              </AppText>
              {user.email ? (
                <AppText
                  variant="bodySmall"
                  color="textSecondary"
                  style={{ marginTop: 2 }}>
                  {user.email}
                </AppText>
              ) : null}
              <AppText
                variant="caption"
                color="textMuted"
                style={{ marginTop: theme.spacing.xs }}>
                {t('লগইন করা আছে')} · {t('নিরাপদ সেশন')}
              </AppText>
              <AppText
                variant="caption"
                color="textMuted"
                style={{ marginTop: 2 }}>
                {t('টোকেন শুধু ডিভাইসের সুরক্ষিত স্টোরেজে রাখা হয়।')}
              </AppText>
              <AppButton
                label={busy ? t('লগআউট হচ্ছে...') : t('লগআউট করুন')}
                variant="outline"
                onPress={handleLogout}
                loading={busy}
                disabled={busy}
                style={{ marginTop: theme.spacing.md }}
              />
            </AppCard>
          ) : (
            <View style={{ gap: theme.spacing.sm }}>
              <MenuRow
                icon="🔐"
                title={t('লগইন করুন')}
                subtitle={
                  configured
                    ? t('নিরাপদে লগইন করুন')
                    : t('অতিথি হিসেবে ব্যবহার করছেন')
                }
                onPress={() => router.push('/login')}
              />
              <MenuRow
                icon="✨"
                title={t('নতুন অ্যাকাউন্ট খুলুন')}
                subtitle={
                  configured
                    ? t('অ্যাকাউন্ট তৈরি করুন')
                    : t('অ্যাকাউন্ট সেবা এখনো কনফিগার করা হয়নি')
                }
                onPress={() => router.push('/register')}
              />
              {error ? (
                <AppText
                  variant="caption"
                  color="error"
                  accessibilityLiveRegion="polite">
                  {error}
                </AppText>
              ) : null}
            </View>
          )}

          <AppText
            variant="bodySmall"
            color="textSecondary"
            style={{
              marginTop: theme.layout.sectionGap,
              marginBottom: theme.spacing.sm,
              fontFamily: theme.fonts.semibold,
            }}>
            {t('অ্যাপ')}
          </AppText>

          <View style={{ gap: theme.spacing.sm }}>
            <MenuRow
              icon="⚙"
              title={t('সেটিংস')}
              subtitle={t('থিম, ভাষা ও সার্চ ইতিহাস')}
              onPress={() => router.push('/settings')}
            />
            <MenuRow
              icon="ℹ"
              title={t('অ্যাপ সম্পর্কে')}
              subtitle={t('সংস্করণ, ডেটা সূত্র ও ডেভেলপার')}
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
            {t('লিংক')}
          </AppText>

          <View style={{ gap: theme.spacing.sm }}>
            <MenuRow
              icon="🌐"
              title={t('ওয়েবসাইট')}
              subtitle="my-bazardor-app.vercel.app"
              external
              onPress={() => openUrl(WEBSITE_URL)}
            />
            <MenuRow
              icon="🐙"
              title={t('GitHub রিপোজিটরি')}
              subtitle={t('প্রকল্পের সোর্স কোড')}
              external
              onPress={() => openUrl(GITHUB_URL)}
            />
          </View>

          <AppText
            variant="caption"
            color="textMuted"
            align="center"
            style={{ marginTop: theme.layout.sectionGap }}>
            {t('এই অ্যাপে কোনো অ্যাকাউন্ট বা ব্যক্তিগত তথ্য প্রয়োজন হয় না।')}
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
