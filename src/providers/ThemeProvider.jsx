import { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { darkTheme, lightTheme } from '@/constants/theme';

const ThemeContext = createContext(null);

const fallbackValue = {
  mode: 'light',
  theme: lightTheme,
  setMode: () => {},
  toggleTheme: () => {},
};

/**
 * App-wide theme provider.
 *
 * The initial mode is always light. Dark tokens already exist so a future
 * settings screen can switch modes without touching component code.
 */
export function AppThemeProvider({ children, initialMode = 'light' }) {
  const [mode, setMode] = useState(initialMode === 'dark' ? 'dark' : 'light');

  const toggleTheme = useCallback(() => {
    setMode((current) => (current === 'light' ? 'dark' : 'light'));
  }, []);

  const value = useMemo(
    () => ({
      mode,
      theme: mode === 'dark' ? darkTheme : lightTheme,
      setMode,
      toggleTheme,
    }),
    [mode, toggleTheme]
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
