/**
 * Bazar Dor typography tokens.
 *
 * The website uses Geist, which has no Bengali glyphs. For the mobile app we
 * load Noto Sans Bengali (SIL Open Font License) as a local asset.
 *
 * Each weight is registered as its own family by `useAppFonts()` so we never
 * rely on synthetic font weights on Android.
 */

export const fontFamilies = {
  regular: 'NotoSansBengali_400Regular',
  medium: 'NotoSansBengali_500Medium',
  semibold: 'NotoSansBengali_600SemiBold',
  bold: 'NotoSansBengali_700Bold',
};

export const fontSizes = {
  display: 32,
  heading1: 28,
  heading2: 24,
  heading3: 20,
  bodyLarge: 16,
  bodyMedium: 14,
  bodySmall: 13,
  caption: 12,
  button: 16,
  price: 28,
};

/**
 * Bengali needs a little more vertical room than Latin at the same size.
 * Line heights are intentionally generous to keep conjuncts readable.
 */
export const lineHeights = {
  display: 42,
  heading1: 38,
  heading2: 34,
  heading3: 30,
  bodyLarge: 26,
  bodyMedium: 22,
  bodySmall: 20,
  caption: 18,
  button: 24,
  price: 38,
};

export const typography = {
  display: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.display,
    lineHeight: lineHeights.display,
  },
  heading1: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.heading1,
    lineHeight: lineHeights.heading1,
  },
  heading2: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.heading2,
    lineHeight: lineHeights.heading2,
  },
  heading3: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.heading3,
    lineHeight: lineHeights.heading3,
  },
  bodyLarge: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.bodyLarge,
    lineHeight: lineHeights.bodyLarge,
  },
  bodyMedium: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.bodyMedium,
    lineHeight: lineHeights.bodyMedium,
  },
  bodySmall: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.bodySmall,
    lineHeight: lineHeights.bodySmall,
  },
  caption: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.caption,
    lineHeight: lineHeights.caption,
  },
  button: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.button,
    lineHeight: lineHeights.button,
  },
  price: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.price,
    lineHeight: lineHeights.price,
  },
};

/**
 * English typography.
 *
 * Noto Sans Bengali ships a complete Latin set that pairs with the Bengali
 * glyphs, so the same local font is used for both languages (no extra download
 * and no missing-glyph fallback for real Bengali product names shown while the
 * UI is in English). Latin text needs less vertical room, so only the line
 * heights change.
 */
export const englishLineHeights = {
  display: 38,
  heading1: 34,
  heading2: 30,
  heading3: 26,
  bodyLarge: 22,
  bodyMedium: 20,
  bodySmall: 18,
  caption: 16,
  button: 22,
  price: 34,
};

export const englishTypography = Object.fromEntries(
  Object.entries(typography).map(([key, value]) => [
    key,
    { ...value, lineHeight: englishLineHeights[key] ?? value.lineHeight },
  ])
);
