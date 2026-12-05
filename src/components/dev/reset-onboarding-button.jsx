import { router } from 'expo-router';

import { AppButton } from '@/components/ui';
import { resetOnboarding } from '@/lib/onboarding-storage';

/**
 * Development-only shortcut to replay the onboarding.
 *
 * Rendered only when `__DEV__` is true, so it never ships to production.
 * It lives at the bottom of the Home screen for development builds.
 */
export function ResetOnboardingButton() {
  if (!__DEV__) {
    return null;
  }

  const handlePress = async () => {
    await resetOnboarding();
    router.replace('/onboarding');
  };

  return (
    <AppButton
      variant="outline"
      size="sm"
      label="ডেভেলপার: অনবোর্ডিং রিসেট"
      accessibilityLabel="ডেভেলপার: অনবোর্ডিং আবার দেখুন"
      onPress={handlePress}
      style={{ alignSelf: 'center', maxWidth: '100%' }}
    />
  );
}
