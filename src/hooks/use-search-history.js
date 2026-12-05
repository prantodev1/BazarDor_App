import { useCallback, useEffect, useRef, useState } from 'react';

import {
  addSearchTermToHistory,
  clearSearchHistoryStorage,
  readSearchHistory,
  removeSearchTermFromHistory,
  writeSearchHistory,
} from '@/lib/search-history-storage';

function sameHistory(a, b) {
  return (
    a.length === b.length && a.every((term, index) => term === b[index])
  );
}

/**
 * Recent search terms backed by AsyncStorage.
 *
 * - Loads once on mount.
 * - Updates the UI immediately, then persists in the background.
 * - Storage failures are already handled by the storage module, so search
 *   keeps working even when persistence is unavailable.
 */
export function useSearchHistory() {
  const [history, setHistory] = useState([]);
  const historyRef = useRef([]);

  useEffect(() => {
    let active = true;

    readSearchHistory().then((items) => {
      if (!active) {
        return;
      }

      // Do not clobber a term the user added while the read was in flight.
      if (historyRef.current.length === 0) {
        historyRef.current = items;
        setHistory(items);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const commit = useCallback((next) => {
    historyRef.current = next;
    setHistory(next);
    void writeSearchHistory(next);
  }, []);

  const addTerm = useCallback(
    (term) => {
      const next = addSearchTermToHistory(historyRef.current, term);

      if (!sameHistory(next, historyRef.current)) {
        commit(next);
      }
    },
    [commit]
  );

  const removeTerm = useCallback(
    (term) => {
      const next = removeSearchTermFromHistory(historyRef.current, term);

      if (!sameHistory(next, historyRef.current)) {
        commit(next);
      }
    },
    [commit]
  );

  const clearAll = useCallback(() => {
    historyRef.current = [];
    setHistory([]);
    void clearSearchHistoryStorage();
  }, []);

  return { history, addTerm, removeTerm, clearAll };
}
