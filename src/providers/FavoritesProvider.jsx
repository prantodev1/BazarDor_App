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
  readFavoriteIds,
  sanitizeFavoriteIds,
  writeFavoriteIds,
} from '@/lib/favorites-storage';

const FavoritesContext = createContext(null);

const fallbackValue = {
  favoriteIds: [],
  favoriteIdSet: new Set(),
  hydrated: true,
  storageError: false,
  isFavorite: () => false,
  addFavorite: () => {},
  removeFavorite: () => {},
  removeFavorites: () => {},
  toggleFavorite: () => {},
  clearFavorites: () => {},
};

function keyOf(productId) {
  return productId === null || productId === undefined
    ? ''
    : String(productId).trim();
}

/**
 * Favorites state shared by every screen.
 *
 * - Reads persisted IDs once on mount.
 * - Updates the UI immediately and writes to AsyncStorage in the background.
 * - A storage write failure only surfaces a small warning; in-memory favorites
 *   keep working for the current session.
 */
export function FavoritesProvider({ children }) {
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState(false);

  const idsRef = useRef([]);
  const dirtyRef = useRef(false);

  useEffect(() => {
    let active = true;

    readFavoriteIds().then((stored) => {
      if (!active) {
        return;
      }

      // Never clobber a favorite the user added while the read was in flight.
      if (!dirtyRef.current) {
        idsRef.current = stored;
        setFavoriteIds(stored);
      }

      setHydrated(true);
    });

    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback((next) => {
    const sanitized = sanitizeFavoriteIds(next);

    dirtyRef.current = true;
    idsRef.current = sanitized;
    setFavoriteIds(sanitized);

    void writeFavoriteIds(sanitized).then((ok) => {
      setStorageError(!ok);
    });
  }, []);

  const addFavorite = useCallback(
    (productId) => {
      const id = keyOf(productId);

      if (!id || idsRef.current.includes(id)) {
        return;
      }

      persist([id, ...idsRef.current]);
    },
    [persist]
  );

  const removeFavorite = useCallback(
    (productId) => {
      const id = keyOf(productId);

      if (!id || !idsRef.current.includes(id)) {
        return;
      }

      persist(idsRef.current.filter((item) => item !== id));
    },
    [persist]
  );

  const removeFavorites = useCallback(
    (productIds) => {
      if (!Array.isArray(productIds) || productIds.length === 0) {
        return;
      }

      const removeSet = new Set(productIds.map(keyOf).filter(Boolean));
      const next = idsRef.current.filter((id) => !removeSet.has(id));

      if (next.length !== idsRef.current.length) {
        persist(next);
      }
    },
    [persist]
  );

  const toggleFavorite = useCallback(
    (productId) => {
      const id = keyOf(productId);

      if (!id) {
        return;
      }

      if (idsRef.current.includes(id)) {
        removeFavorite(id);
      } else {
        addFavorite(id);
      }
    },
    [addFavorite, removeFavorite]
  );

  const clearFavorites = useCallback(() => {
    persist([]);
  }, [persist]);

  const favoriteIdSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const isFavorite = useCallback(
    (productId) => {
      const id = keyOf(productId);

      return Boolean(id) && favoriteIdSet.has(id);
    },
    [favoriteIdSet]
  );

  const value = useMemo(
    () => ({
      favoriteIds,
      favoriteIdSet,
      hydrated,
      storageError,
      isFavorite,
      addFavorite,
      removeFavorite,
      removeFavorites,
      toggleFavorite,
      clearFavorites,
    }),
    [
      favoriteIds,
      favoriteIdSet,
      hydrated,
      storageError,
      isFavorite,
      addFavorite,
      removeFavorite,
      removeFavorites,
      toggleFavorite,
      clearFavorites,
    ]
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

/** Read Favorites. Falls back to a safe no-op outside the provider. */
export function useFavorites() {
  return useContext(FavoritesContext) ?? fallbackValue;
}
