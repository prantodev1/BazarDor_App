/**
 * Bazar Dor color tokens.
 *
 * Source of truth: the existing Next.js website
 * (src/app/page.tsx, globals.css, components/*).
 * Keep every screen/component reading from this file instead of
 * hardcoding hex values.
 */

export const palette = {
  // Brand greens
  green50: '#F1F6F1',
  green100: '#E2F3E8',
  green200: '#DFE7DF',
  green300: '#B9D5BC',
  green600: '#16A34A',
  green700: '#15803D',
  green800: '#166534',

  // Sage / surfaces
  sage50: '#F3F8F4',
  sage100: '#F0F5F0',
  cream: '#FAFCFA',
  hero: '#F9FCF9',

  // Text
  ink: '#202820',
  inkSoft: '#303830',
  muted: '#667067',
  mutedLight: '#7A847B',

  // Feedback
  red600: '#DC2626',
  amber600: '#D97706',

  // Neutrals
  white: '#FFFFFF',
  black: '#000000',
};

export const lightColors = {
  primary: palette.green700,
  primaryDark: palette.green800,
  primaryLight: palette.green100,

  background: palette.green50,
  backgroundSecondary: palette.sage50,
  surface: palette.cream,
  surfaceSecondary: palette.sage100,
  surfaceElevated: palette.hero,

  textPrimary: palette.ink,
  textSecondary: palette.muted,
  textMuted: palette.mutedLight,
  textInverse: palette.white,

  border: palette.green200,
  borderStrong: palette.green300,

  success: palette.green700,
  warning: palette.amber600,
  error: palette.red600,

  // Price movement (Bangladesh convention: red = up, green = down)
  priceUp: palette.red600,
  priceDown: palette.green700,
  priceFlat: palette.muted,
  priceUpSoft: '#FEE2E2',
  priceDownSoft: '#DCFCE7',

  white: palette.white,
  black: palette.black,
  transparent: 'transparent',
};

/**
 * Dark theme foundation.
 * The app defaults to light in Phase 02; these tokens are ready for a
 * future theme switch without changing component code.
 */
export const darkColors = {
  primary: '#4ADE80',
  primaryDark: '#22C55E',
  primaryLight: '#14351F',

  background: '#0B120E',
  backgroundSecondary: '#101A13',
  surface: '#16211A',
  surfaceSecondary: '#1D2A22',
  surfaceElevated: '#1A2620',

  textPrimary: '#F2F7F3',
  textSecondary: '#A7B5AB',
  textMuted: '#7D8C82',
  textInverse: '#0B120E',

  border: '#2A3A30',
  borderStrong: '#3C5545',

  success: '#4ADE80',
  warning: '#FBBF24',
  error: '#F87171',

  priceUp: '#F87171',
  priceDown: '#4ADE80',
  priceFlat: '#A7B5AB',
  priceUpSoft: '#3F1D1D',
  priceDownSoft: '#123524',

  white: palette.white,
  black: palette.black,
  transparent: 'transparent',
};

/** Default palette used by standalone components outside a provider. */
export const colors = lightColors;
