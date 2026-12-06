import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

import { BrandLogo } from './BrandLogo';

/**
 * BrandSplash
 *
 * In-app splash shown while the onboarding flag is read.
 *
 * - The native splash (same #F1F6F1 background) is hidden on mount, so the
 *   hand-off is seamless.
 * - Content fades/slides in with lightweight native-driver animations.
 * - Once `ready` is true (and `minDuration` has passed) the overlay fades out
 *   and `onFinish` is called so the gate can navigate.
 */
export function BrandSplash({ ready = false, onFinish, minDuration = 1300 }) {
  const { theme, mode } = useAppTheme();
  const { t } = useTranslation();

  // Stable Animated values. `useState` is the React Compiler friendly way to
  // keep a mutable object for the lifetime of the component.
  const [overlayOpacity] = useState(() => new Animated.Value(1));
  const [logoOpacity] = useState(() => new Animated.Value(0));
  const [logoScale] = useState(() => new Animated.Value(0.9));
  const [textOpacity] = useState(() => new Animated.Value(0));
  const [textTranslate] = useState(() => new Animated.Value(10));

  const startedAt = useRef(0);
  const hasFinished = useRef(false);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    startedAt.current = Date.now();
    SplashScreen.hideAsync().catch(() => {
      // The splash may already be hidden (e.g. fast refresh); nothing to do.
    });

    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        damping: 14,
        stiffness: 120,
        mass: 0.9,
        useNativeDriver: true,
      }),
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 420,
        delay: 160,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(textTranslate, {
        toValue: 0,
        duration: 420,
        delay: 160,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [logoOpacity, logoScale, textOpacity, textTranslate]);

  useEffect(() => {
    if (!ready) {
      return undefined;
    }

    const remaining = Math.max(0, minDuration - (Date.now() - startedAt.current));
    const timer = setTimeout(() => {
      if (hasFinished.current) {
        return;
      }
      hasFinished.current = true;

      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 260,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          onFinishRef.current?.();
        }
      });
    }, remaining);

    return () => clearTimeout(timer);
  }, [ready, minDuration, overlayOpacity]);

  return (
    <Animated.View
      style={[styles.root, { backgroundColor: theme.colors.background, opacity: overlayOpacity }]}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />

      <View
        pointerEvents="none"
        style={[
          styles.halo,
          styles.haloTop,
          { backgroundColor: theme.colors.primaryLight },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.halo,
          styles.haloBottom,
          { backgroundColor: theme.colors.surfaceSecondary },
        ]}
      />

      <Animated.View style={{ opacity: logoOpacity, transform: [{ scale: logoScale }] }}>
        <BrandLogo size={96} />
      </Animated.View>

      <Animated.View
        style={[
          styles.titleBlock,
          {
            marginTop: theme.spacing.xl,
            opacity: textOpacity,
            transform: [{ translateY: textTranslate }],
          },
        ]}>
        <AppText variant="heading1" color="textPrimary" align="center">
          {t('বাজার দর')}
        </AppText>
        <AppText
          variant="bodyMedium"
          color="textSecondary"
          align="center"
          style={[styles.tagline, { marginTop: theme.spacing.sm }]}>
          {t('প্রতিদিনের বাজারদর, হাতের মুঠোয়')}
        </AppText>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  halo: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.55,
  },
  haloTop: {
    width: 300,
    height: 300,
    top: -110,
    right: -90,
  },
  haloBottom: {
    width: 220,
    height: 220,
    bottom: -80,
    left: -70,
    opacity: 0.7,
  },
  titleBlock: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  tagline: {
    maxWidth: 280,
  },
});
