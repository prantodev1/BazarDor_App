/**
 * Central Bazar Dor theme.
 *
 * `lightTheme` is the app default. `darkTheme` is a ready foundation for a
 * future theme switch; there is no theme settings screen yet.
 */

import '@/global.css';

import { Platform } from 'react-native';

import { darkColors, lightColors } from './colors';
import { radius } from './radius';
import { shadows } from './shadows';
import { layout, spacing } from './spacing';
import { fontFamilies, typography } from './typography';

export const lightTheme = {
  mode: 'light',
  colors: lightColors,
  typography,
  fonts: fontFamilies,
  spacing,
  layout,
  radius,
  shadows,
};

export const darkTheme = {
  ...lightTheme,
  mode: 'dark',
  colors: darkColors,
};

/** Default theme consumed by components when no provider is present. */
export const theme = lightTheme;

/* -------------------------------------------------------------------------- */
/* Legacy template tokens                                                     */
/*                                                                            */
/* The Expo starter screens/components still import these names. Keeping them  */
/* here lets Phase 03 replace those screens without breaking the project now.  */
/* -------------------------------------------------------------------------- */

export const Colors = {
  light: {
    text: lightColors.textPrimary,
    background: lightColors.background,
    backgroundElement: lightColors.surfaceSecondary,
    backgroundSelected: lightColors.primaryLight,
    textSecondary: lightColors.textSecondary,
  },
  dark: {
    text: darkColors.textPrimary,
    background: darkColors.background,
    backgroundElement: darkColors.surfaceSecondary,
    backgroundSelected: darkColors.primaryLight,
    textSecondary: darkColors.textSecondary,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
};

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
