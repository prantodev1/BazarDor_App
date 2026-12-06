import { useCallback, useEffect, useRef, useState } from 'react';

import { t } from '@/i18n/translate';
import {
  BazarDorApiError,
  fetchCategoryBySlug,
  fetchProductById,
  fetchProducts,
  fetchProductsByCategory,
} from '@/services/bazardor-api';

const FALLBACK_ERROR_MESSAGE =
  'পণ্যের তথ্য লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।';

const initialState = {
  status: 'loading',
  data: null,
  error: null,
  errorCode: null,
  refreshError: null,
};

/**
 * Shared request lifecycle for the product listing and product details screens.
 *
 * - Starts in the loading state.
 * - Aborts the previous request when the loader changes or the screen unmounts.
 * - Keeps initial loading, pull-to-refresh and retry as separate states.
 * - Turns errors into Bengali messages and exposes a stable `errorCode`
 *   (`not_found` for invalid IDs) so the UI can choose the right message.
 */
function useAsyncResource(loader) {
  const [state, setState] = useState(initialState);
  const [refreshing, setRefreshing] = useState(false);

  const requestIdRef = useRef(0);
  const controllerRef = useRef(null);
  const mountedRef = useRef(true);

  const load = useCallback(
    async ({ mode = 'initial' } = {}) => {
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;

      controllerRef.current?.abort();

      const controller = new AbortController();
      controllerRef.current = controller;

      if (mode === 'refresh') {
        setRefreshing(true);
      }

      try {
        const data = await loader({ signal: controller.signal });

        if (!mountedRef.current || requestId !== requestIdRef.current) {
          return;
        }

        setState({
          status: 'success',
          data,
          error: null,
          errorCode: null,
          refreshError: null,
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
            : t(FALLBACK_ERROR_MESSAGE);
        const errorCode =
          error instanceof BazarDorApiError ? error.code : null;

        setState((current) => {
          if (mode === 'refresh' && current.status === 'success') {
            return { ...current, refreshError: message };
          }

          return {
            ...current,
            status: 'error',
            error: message,
            errorCode,
            refreshError: null,
          };
        });
      } finally {
        if (mountedRef.current && requestId === requestIdRef.current) {
          setRefreshing(false);
        }
      }
    },
    [loader]
  );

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
    load({ mode: 'refresh' });
  }, [load]);

  const retry = useCallback(() => {
    setState((current) => ({
      ...current,
      status: 'loading',
      error: null,
      errorCode: null,
      refreshError: null,
    }));

    load({ mode: 'retry' });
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

/**
 * Products for the listing screen.
 *
 * - With `category`, uses the verified `/products?category=<slug>` filter.
 * - Without `category`, loads all products for the "সব পণ্য" screen.
 * - When a deep link did not pass `categoryName`, resolves it from
 *   `/categories/<slug>` so the heading is still Bengali.
 */
export function useProductList({ category, categoryName, categoryIcon } = {}) {
  const loader = useCallback(
    async ({ signal }) => {
      const [products, resolvedCategory] = await Promise.all([
        category
          ? fetchProductsByCategory(category, { signal })
          : fetchProducts({ signal }),
        category && !categoryName
          ? fetchCategoryBySlug(category, { signal })
          : Promise.resolve(null),
      ]);

      return {
        products,
        category: resolvedCategory
          ? resolvedCategory
          : category
            ? {
                slug: category,
                nameBn: categoryName || category,
                icon: categoryIcon || '🛒',
              }
            : null,
      };
    },
    [category, categoryName, categoryIcon]
  );

  return useAsyncResource(loader);
}

/** Single product for the details screen (`/products/<id>`). */
export function useProductDetails(productId) {
  const loader = useCallback(
    async ({ signal }) => {
      if (
        productId === null ||
        productId === undefined ||
        String(productId).trim() === ''
      ) {
        throw new BazarDorApiError(t('পণ্যটি পাওয়া যায়নি।'), {
          code: 'not_found',
        });
      }

      return fetchProductById(productId, { signal });
    },
    [productId]
  );

  return useAsyncResource(loader);
}
