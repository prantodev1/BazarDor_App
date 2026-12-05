import { useFonts } from 'expo-font';

/**
 * Local Noto Sans Bengali faces (SIL OFL 1.1).
 * Each weight is registered as a separate family to avoid synthetic weights
 * on Android. See `src/constants/typography.js`.
 */
export const appFonts = {
  NotoSansBengali_400Regular: require('@/assets/fonts/NotoSansBengali-Regular.ttf'),
  NotoSansBengali_500Medium: require('@/assets/fonts/NotoSansBengali-Medium.ttf'),
  NotoSansBengali_600SemiBold: require('@/assets/fonts/NotoSansBengali-SemiBold.ttf'),
  NotoSansBengali_700Bold: require('@/assets/fonts/NotoSansBengali-Bold.ttf'),
};

export function useAppFonts() {
  return useFonts(appFonts);
}
