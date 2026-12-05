import { useLocalSearchParams } from 'expo-router';

import { ProductListingScreen } from '@/components/products';

function firstParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Category product listing.
 *
 * Normal navigation passes the verified category slug plus its Bengali name
 * and icon. A deep link may pass only the slug, in which case the listing hook
 * resolves the name from `/categories/<slug>`.
 */
export default function CategoryScreen() {
  const params = useLocalSearchParams();

  return (
    <ProductListingScreen
      categorySlug={firstParam(params.id)}
      categoryName={firstParam(params.name)}
      categoryIcon={firstParam(params.icon)}
    />
  );
}
