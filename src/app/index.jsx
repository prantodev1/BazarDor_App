import { Redirect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { BrandSplash } from '@/components/brand/BrandSplash';
import { hasCompletedOnboarding } from '@/lib/onboarding-storage';

/** Never leave the user stuck on the splash if storage is slow. */
const STATUS_TIMEOUT_MS = 2500;

/**
 * Splash gate (route "/").
 *
 * 1. Shows the branded splash.
 * 2. Reads the onboarding flag.
 * 3. Redirects to /onboarding (first launch) or /home (returning user).
 *
 * `<Redirect>` replaces the current entry, so there is no back-stack loop.
 */
export default function SplashGateScreen() {
  const [completed, setCompleted] = useState(null);
  const [target, setTarget] = useState(null);

  useEffect(() => {
    let active = true;
    let timer;

    const timeout = new Promise((resolve) => {
      timer = setTimeout(() => resolve(false), STATUS_TIMEOUT_MS);
    });

    Promise.race([hasCompletedOnboarding(), timeout]).then((value) => {
      clearTimeout(timer);
      if (active) {
        setCompleted(Boolean(value));
      }
    });

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  const handleFinish = useCallback(() => {
    setTarget(completed ? '/home' : '/onboarding');
  }, [completed]);

  if (target) {
    return <Redirect href={target} />;
  }

  return <BrandSplash ready={completed !== null} onFinish={handleFinish} />;
}
