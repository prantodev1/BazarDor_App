import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
  Stack,
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';

import { darkColors, lightColors } from '@/constants/colors';
import { useAppFonts } from '@/hooks/use-app-fonts';
import { AppThemeProvider, useAppTheme } from '@/providers/ThemeProvider';

SplashScreen.preventAutoHideAsync();

/**
 * Root layout.
 *
 * Phase 02: local Noto Sans Bengali fonts + app theme provider.
 * Phase 03: a root Stack for the splash gate ("/"), onboarding and the tab
 *           group. The branded splash lives in the gate screen, so the native
 *           splash is handed off with the same background color.
 */
export default function RootLayout() {
  const [fontsLoaded, fontError] = useAppFonts();

  useEffect(() => {
    if (fontError) {
      console.warn('Bazar Dor: failed to load Noto Sans Bengali fonts.', fontError);
    }
  }, [fontError]);

  // Keep the native splash visible until the fonts are ready. On error we
  // continue with the platform fallback font instead of blocking the app.
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <AppThemeProvider initialMode="light">
      <RootNavigation />
    </AppThemeProvider>
  );
}

function RootNavigation() {
  const { mode } = useAppTheme();

  const navigationTheme = useMemo(() => {
    const base = mode === 'dark' ? DarkTheme : DefaultTheme;
    const colors = mode === 'dark' ? darkColors : lightColors;

    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.textPrimary,
        border: colors.border,
        notification: colors.error,
      },
    };
  }, [mode]);

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <StatusBar style="dark" />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: navigationTheme.colors.background },
        }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen
          name="category/[id]"
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="products"
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="product/[id]"
          options={{ animation: 'slide_from_right' }}
        />
      </Stack>
    </NavigationThemeProvider>
  );
}
