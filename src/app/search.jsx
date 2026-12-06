import { useLocalSearchParams } from 'expo-router';

import { SearchScreen } from '@/components/search/search-screen';

function firstParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Dedicated search route.
 *
 * The Home search field navigates here with `?q=<term>`; the screen also works
 * as a normal deep link without any parameters.
 */
export default function SearchRoute() {
  const params = useLocalSearchParams();

  return <SearchScreen initialQuery={firstParam(params.q) ?? ''} />;
}
