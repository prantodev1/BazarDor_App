import { useMemo } from 'react';
import {
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';

import { useAppTheme } from '@/providers/ThemeProvider';

import { ProductCard } from './product-card';
import {
  ProductEmptyState,
  ProductErrorState,
  ProductLoadingState,
} from './product-status';

/** Pad the last row so a lone card does not stretch across the full width. */
function buildGridData(products, columns) {
  if (!products.length) {
    return [];
  }

  const remainder = products.length % columns;

  if (remainder === 0) {
    return products;
  }

  return [
    ...products,
    ...Array.from({ length: columns - remainder }, () => null),
  ];
}

/**
 * Responsive two-column product grid.
 *
 * Loading, error and empty states live here so the listing screen only passes
 * real API data plus navigation callbacks. The grid is a `FlatList` (not a
 * nested ScrollView) and uses stable product IDs as keys.
 */
export function ProductGrid({
  status,
  products,
  columns = 2,
  error,
  refreshing,
  onRefresh,
  onRetry,
  onSelectProduct,
}) {
  const { theme } = useAppTheme();
  const data = useMemo(
    () => buildGridData(products, columns),
    [products, columns]
  );

  if (status === 'loading') {
    return <ProductLoadingState columns={columns} />;
  }

  if (status === 'error') {
    return <ProductErrorState message={error} onRetry={onRetry} />;
  }

  if (products.length === 0) {
    return <ProductEmptyState onRetry={onRetry} />;
  }

  return (
    <FlatList
      key={columns}
      style={styles.list}
      data={data}
      numColumns={columns}
      keyExtractor={(item, index) =>
        item?.id !== null && item?.id !== undefined
          ? `product-${item.id}`
          : `spacer-${index}`
      }
      renderItem={({ item }) =>
        item ? (
          <ProductCard
            product={item}
            onPress={
              onSelectProduct ? () => onSelectProduct(item) : undefined
            }
            style={styles.cell}
          />
        ) : (
          <View style={styles.cell} />
        )
      }
      columnWrapperStyle={{
        gap: theme.spacing.md,
        marginBottom: theme.spacing.md,
      }}
      contentContainerStyle={[
        styles.content,
        {
          paddingHorizontal: theme.layout.screenPadding,
          paddingTop: theme.spacing.md,
          paddingBottom: theme.spacing['2xl'],
        },
      ]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        Platform.OS === 'web' ? undefined : (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
            progressBackgroundColor={theme.colors.surface}
          />
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  content: {
    width: '100%',
  },
  cell: {
    flex: 1,
    minWidth: 0,
  },
});
