import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { darkTheme, lightTheme } from '@/constants/theme';
import { englishTypography } from '@/constants/typography';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/i18n';
import {
  normalizeThemePreference,
  readThemePreference,
  writeThemePreference,
} from '@/lib/settings-storage';

const ThemeContext = createContext(null);

const fallbackValue = {
  mode: 'light',
  preference: 'light',
  theme: lightTheme,
  hydrated: true,
  setPreference: () => {},
  setMode: () => {},
  toggleTheme: () => {},
};

/**
 * App-wide theme provider.
 *
 * Preference can be `light`, `dark` or `system`. It is read from AsyncStorage
 * once on mount and written back whenever the user changes it. `mode` is the
 * resolved mode that components should use for colors and the status bar.
 */
export function AppThemeProvider({ children, initialMode = 'light' }) {
  const systemScheme = useColorScheme();
  const { language } = useTranslation();
  const [preference, setPreferenceState] = useState(() =>
    normalizeThemePreference(initialMode)
  );
  const [hydrated, setHydrated] = useState(false);
  const dirtyRef = useRef(false);

  useEffect(() => {
    let active = true;

    readThemePreference().then((stored) => {
      if (!active) {
        return;
      }

      // Do not overwrite a choice the user made while storage was loading.
      if (!dirtyRef.current) {
        setPreferenceState(stored);
      }

      setHydrated(true);
    });

    return () => {
      active = false;
    };
  }, []);

  const setPreference = useCallback((value) => {
    const normalized = normalizeThemePreference(value);

    dirtyRef.current = true;
    setPreferenceState(normalized);
    void writeThemePreference(normalized);
  }, []);

  const mode =
    preference === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : preference;

  const toggleTheme = useCallback(() => {
    setPreference(mode === 'light' ? 'dark' : 'light');
  }, [mode, setPreference]);

  const theme = useMemo(() => {
    const base = mode === 'dark' ? darkTheme : lightTheme;

    // English uses Latin-tuned typography; the font family stays the same so
    // real Bengali product names never fall back to a missing glyph.
    return language === 'en'
      ? { ...base, typography: englishTypography }
      : base;
  }, [mode, language]);

  const value = useMemo(
    () => ({
      mode,
      preference,
      theme,
      hydrated,
      setPreference,
      // Kept for Phase 02 compatibility: setting a mode acts like setting a
      // preference directly.
      setMode: setPreference,
      toggleTheme,
    }),
    [mode, preference, theme, hydrated, setPreference, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * Read the current theme. Falls back to the light theme when a component is
 * rendered outside the provider (useful for isolated previews/tests).
 */
export function useAppTheme() {
  return useContext(ThemeContext) ?? fallbackValue;
}
