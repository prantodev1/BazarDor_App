import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  SETTINGS_KEY,
  readLanguagePreference,
  writeLanguagePreference,
} from '@/lib/settings-storage';

import {
  getCurrentLanguage,
  isBengali,
  isEnglish,
  setCurrentLanguage,
} from './language-state';
import {
  DEFAULT_LANGUAGE,
  LANGUAGES,
  LANGUAGE_META,
  normalizeLanguage,
} from './translations';
import { localize, normalizeMessage, t, translate } from './translate';

export { DEFAULT_LANGUAGE, LANGUAGES, LANGUAGE_META, normalizeLanguage };
export { getCurrentLanguage, isBengali, isEnglish, setCurrentLanguage };
export { localize, normalizeMessage, t, translate };

const STORAGE_KEY = SETTINGS_KEY;

async function readStoredLanguage() {
  return readLanguagePreference();
}

async function writeStoredLanguage(language) {
  return writeLanguagePreference(language);
}

const LanguageContext = createContext(null);

const fallbackValue = {
  language: DEFAULT_LANGUAGE,
  isBengali: true,
  hydrated: true,
  setLanguage: () => {},
  t: (source, vars) => translate(DEFAULT_LANGUAGE, source, vars),
};

/**
 * App-wide language provider.
 *
 * Bengali is the default. The chosen language is persisted in AsyncStorage and
 * restored on launch. The module-level language is updated synchronously so
 * formatters and API error messages use the same language during render.
 */
export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(DEFAULT_LANGUAGE);
  const [hydrated, setHydrated] = useState(false);
  const dirtyRef = useRef(false);

  // Keep non-React helpers in sync before children render.
  setCurrentLanguage(language);

  useEffect(() => {
    let active = true;

    readStoredLanguage().then((stored) => {
      if (!active) {
        return;
      }

      // Do not overwrite a change the user made while storage was loading.
      if (!dirtyRef.current) {
        setLanguageState(stored);
      }

      setHydrated(true);
    });

    return () => {
      active = false;
    };
  }, []);

  const setLanguage = useCallback((value) => {
    const normalized = normalizeLanguage(value);

    dirtyRef.current = true;
    setCurrentLanguage(normalized);
    setLanguageState(normalized);
    void writeStoredLanguage(normalized);
  }, []);

  const value = useMemo(
    () => ({
      language,
      isBengali: language === 'bn',
      hydrated,
      setLanguage,
      t: (source, vars) => translate(language, source, vars),
    }),
    [language, hydrated, setLanguage]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

/** Read the active language + translator. Safe outside the provider. */
export function useTranslation() {
  return useContext(LanguageContext) ?? fallbackValue;
}

/** Compatibility alias used by some components. */
export function useLanguage() {
  return useTranslation();
}

export { STORAGE_KEY as LANGUAGE_STORAGE_KEY };
