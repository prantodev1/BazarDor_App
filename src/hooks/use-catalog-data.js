import { useCallback, useEffect, useRef, useState } from 'react';

import { t } from '@/i18n/translate';
import { BazarDorApiError, fetchCatalogData } from '@/services/bazardor-api';

const initialState = {
  status: 'loading',
  categories: [],
  products: [],
  error: null,
  refreshError: null,
  fetchedAt: null,
};

/**
 * Loads the shared catalog (`/categories` + `/products`) used by Home and the
 * Categories screen.
 *
 * - One request pair on mount (the service caches it for 60s across screens).
 * - Aborts the previous request when a new load starts or the screen unmounts.
 * - Keeps initial loading, pull-to-refresh and retry as separate states.
 * - Never throws into the UI: errors become a Bengali message.
 */
export function useCatalogData() {
  const [state, setState] = useState(initialState);
  const [refreshing, setRefreshing] = useState(false);

  const requestIdRef = useRef(0);
  const controllerRef = useRef(null);
  const mountedRef = useRef(true);

  const load = useCallback(async ({ force = false, mode = 'initial' } = {}) => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    controllerRef.current?.abort();

    const controller = new AbortController();
    controllerRef.current = controller;

    if (mode === 'refresh') {
      setRefreshing(true);
    }
    // The initial state is already "loading"; retry switches to loading in its
    // event handler so this effect never calls setState synchronously.

    try {
      const data = await fetchCatalogData({
        signal: controller.signal,
        force,
      });

      if (!mountedRef.current || requestId !== requestIdRef.current) {
        return;
      }

      setState({
        status: 'success',
        categories: data.categories,
        products: data.products,
        error: null,
        refreshError: null,
        fetchedAt: data.fetchedAt,
      });
    } catch (error) {
      if (
        !mountedRef.current ||
        requestId !== requestIdRef.current ||
        error?.name === 'AbortError'
      ) {
        return;
      }

      const message =
        error instanceof BazarDorApiError
          ? error.message
          : t(
              'বাজারদর লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
            );

      setState((current) => {
        if (mode === 'refresh' && current.status === 'success') {
          return { ...current, refreshError: message };
        }

        return {
          ...current,
          status: 'error',
          error: message,
          refreshError: null,
        };
      });
    } finally {
      if (mountedRef.current && requestId === requestIdRef.current) {
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;

    // Defer the initial fetch by one microtask. The screen already starts in
    // the "loading" state, and this keeps the effect itself free of a
    // synchronous setState (React's set-state-in-effect rule).
    Promise.resolve().then(() => {
      if (!cancelled) {
        load();
      }
    });

    return () => {
      cancelled = true;
      mountedRef.current = false;
      controllerRef.current?.abort();
    };
  }, [load]);

  const refresh = useCallback(() => {
    load({ force: true, mode: 'refresh' });
  }, [load]);

  const retry = useCallback(() => {
    setState((current) => ({
      ...current,
      status: 'loading',
      error: null,
      refreshError: null,
    }));

    load({ force: true, mode: 'retry' });
  }, [load]);

  const dismissRefreshError = useCallback(() => {
    setState((current) =>
      current.refreshError ? { ...current, refreshError: null } : current
    );
  }, []);

  return {
    ...state,
    refreshing,
    refresh,
    retry,
    dismissRefreshError,
  };
}
