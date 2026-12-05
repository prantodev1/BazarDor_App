import { useMemo } from 'react';

import { useCatalogData } from '@/hooks/use-catalog-data';
import { formatBengaliDate } from '@/lib/format';

/**
 * Home-specific view of the shared catalog.
 *
 * The catalog hook already handles loading/error/refresh. Home additionally
 * shows the Bengali date of the payload it is displaying. The date is derived
 * from the real `fetchedAt` timestamp (not invented during render).
 */
export function useHomeData() {
  const catalog = useCatalogData();

  const dateLabel = useMemo(
    () =>
      catalog.fetchedAt ? formatBengaliDate(new Date(catalog.fetchedAt)) : '',
    [catalog.fetchedAt]
  );

  return { ...catalog, dateLabel };
}
