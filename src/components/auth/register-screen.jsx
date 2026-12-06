import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogo } from '@/components/brand/BrandLogo';
import { ScreenHeader } from '@/components/navigation/screen-header';
import { AppButton, AppCard, AppInput, AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useAuth } from '@/providers/AuthProvider';
import { useAppTheme } from '@/providers/ThemeProvider';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Registration screen (Phase 12).
 *
 * Validation runs locally first, then the real backend is called through
 * AuthProvider. Without a configured auth backend the submit stays disabled
 * and an honest notice is shown — no account is ever created on-device.
 */
export function RegisterScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { register, configured, busy } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/profile');
  };

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const handleSubmit = async () => {
    const errors = {};
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName) errors.name = t('নাম প্রয়োজন');
    if (!cleanEmail) errors.email = t('ইমেইল ও পাসওয়ার্ড দিন');
    else if (!EMAIL_PATTERN.test(cleanEmail)) errors.email = t('সঠিক ইমেইল ঠিকানা দিন');

    if (!password) errors.password = t('ইমেইল ও পাসওয়ার্ড দিন');
    else if (password.length < 8) errors.password = t('পাসওয়ার্ড অন্তত ৮ অক্ষরের হতে হবে');

    if (!confirmPassword) errors.confirmPassword = t('সব ফিল্ড পূরণ করুন');
    else if (password && confirmPassword !== password) {
      errors.confirmPassword = t('পাসওয়ার্ড মিলছে না');
    }

    setFieldErrors(errors);
    setFormError(null);
    if (Object.keys(errors).length > 0) return;

    try {
      await register({ name: cleanName, email: cleanEmail, password });
      router.replace('/home');
    } catch (error) {
      setFormError(
        error instanceof Error && error.message
          ? error.message
          : t('রেজিস্ট্রেশন সফল হয়নি')
      );
    }
  };

  const passwordEye = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন')}
      accessibilityState={{ selected: showPassword }}
      onPress={() => setShowPassword((current) => !current)}
      hitSlop={10}
      style={({ pressed }) => [styles.eyeButton, { opacity: pressed ? 0.6 : 1 }]}>
      <Text
        allowFontScaling={false}
        accessible={false}
        importantForAccessibility="no"
        style={{ fontSize: 18 }}>
        {showPassword ? '🙈' : '👁️'}
      </Text>
    </Pressable>
  );

  return (
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title={t('রেজিস্টার')} onBack={handleBack} />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: theme.layout.screenPadding,
          paddingTop: theme.spacing.lg,
          paddingBottom: theme.layout.sectionGap,
        }}>
        <View style={styles.content}>
          <View style={styles.hero}>
            <BrandLogo size={64} />
            <AppText
              variant="heading1"
              color="textPrimary"
              align="center"
              style={{ marginTop: theme.spacing.md }}>
              {t('নতুন অ্যাকাউন্ট খুলুন')}
            </AppText>
            <AppText
              variant="bodyMedium"
              color="textSecondary"
              align="center"
              style={{ marginTop: theme.spacing.xs }}>
              {t('টোকেন শুধু ডিভাইসের সুরক্ষিত স্টোরেজে রাখা হয়।')}
            </AppText>
          </View>

          {!configured ? (
            <AppCard
              padding="md"
              bordered={false}
              style={{
                marginTop: theme.layout.sectionGap,
                backgroundColor: theme.colors.surfaceSecondary,
              }}>
              <AppText
                variant="bodyMedium"
                color="textPrimary"
                style={{ fontFamily: theme.fonts.semibold }}>
                {t('অ্যাকাউন্ট সেবা এখনো কনফিগার করা হয়নি')}
              </AppText>
              <AppText
                variant="bodySmall"
                color="textSecondary"
                style={{ marginTop: theme.spacing.xs }}>
                {t('এই অ্যাপের ব্যাকএন্ড এখনো সংযুক্ত হয়নি, তাই লগইন বা রেজিস্ট্রেশন এখন কাজ করবে না। ডেটা এই ডিভাইসেই থাকবে।')}
              </AppText>
            </AppCard>
          ) : null}

          <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.lg }}>
            <AppInput
              label={t('নাম')}
              value={name}
              onChangeText={(value) => {
                setName(value);
                clearFieldError('name');
              }}
              placeholder={t('আপনার নাম')}
              error={fieldErrors.name}
              autoCapitalize="words"
              autoCorrect={false}
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              accessibilityLabel={t('নাম')}
            />

            <AppInput
              label={t('ইমেইল')}
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                clearFieldError('email');
              }}
              placeholder={t('ইমেইল ঠিকানা')}
              error={fieldErrors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              accessibilityLabel={t('ইমেইল')}
            />

            <AppInput
              label={t('পাসওয়ার্ড')}
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                clearFieldError('password');
              }}
              placeholder={'••••••••'}
              error={fieldErrors.password}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="next"
              accessibilityLabel={t('পাসওয়ার্ড')}
              rightIcon={passwordEye}
            />

            <AppInput
              label={t('পাসওয়ার্ড নিশ্চিত করুন')}
              value={confirmPassword}
              onChangeText={(value) => {
                setConfirmPassword(value);
                clearFieldError('confirmPassword');
              }}
              placeholder={'••••••••'}
              error={fieldErrors.confirmPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              accessibilityLabel={t('পাসওয়ার্ড নিশ্চিত করুন')}
            />
          </View>

          {formError ? (
            <AppText
              variant="bodySmall"
              color="error"
              accessibilityLiveRegion="polite"
              style={{ marginTop: theme.spacing.md }}>
              {formError}
            </AppText>
          ) : null}

          <AppButton
            label={busy ? t('রেজিস্ট্রেশন হচ্ছে...') : t('অ্যাকাউন্ট তৈরি করুন')}
            onPress={handleSubmit}
            loading={busy}
            disabled={!configured || busy}
            fullWidth
            style={{ marginTop: theme.spacing.lg }}
          />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন')}
            onPress={() => router.replace('/login')}
            style={({ pressed }) => [
              styles.switchRow,
              { opacity: pressed ? 0.65 : 1 },
            ]}>
            <AppText variant="bodyMedium" color="primary" align="center">
              {t('আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন')}
            </AppText>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  hero: { alignItems: 'center' },
  eyeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchRow: { marginTop: 20, paddingVertical: 8 },
});
