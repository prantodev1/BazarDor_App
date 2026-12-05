import { useLocalSearchParams } from 'expo-router';

import { ProductDetails } from '@/components/products';

function firstParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Product details.
 *
 * The only supported identifier is the numeric product ID returned by the API
 * (`/products/<id>`); the route forwards it untouched and the screen handles
 * invalid IDs with a friendly "পণ্যটি পাওয়া যায়নি" state.
 */
export default function ProductDetailsScreen() {
  const params = useLocalSearchParams();

  return <ProductDetails productId={firstParam(params.id)} />;
}
