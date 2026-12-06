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
import { LanguageProvider } from '@/i18n';
import { FavoritesProvider } from '@/providers/FavoritesProvider';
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

  // Deep links can start outside the `/` splash gate, so the native splash is
  // handed off here once fonts are ready (the gate's BrandSplash also calls it).
  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  // Keep the native splash visible until the fonts are ready. On error we
  // continue with the platform fallback font instead of blocking the app.
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <LanguageProvider>
      <AppThemeProvider initialMode="light">
        <FavoritesProvider>
          <RootNavigation />
        </FavoritesProvider>
      </AppThemeProvider>
    </LanguageProvider>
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
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: navigationTheme.colors.background },
        }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen
          name="search"
          options={{ animation: 'slide_from_right' }}
        />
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
        <Stack.Screen
          name="settings"
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="about"
          options={{ animation: 'slide_from_right' }}
        />
      </Stack>
    </NavigationThemeProvider>
  );
}
