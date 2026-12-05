import { useMemo } from 'react';
import {
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';

import { useAppTheme } from '@/providers/ThemeProvider';

import { CategoryCard } from './category-card';
import {
  CategoryEmptyState,
  CategoryErrorState,
  CategoryLoadingState,
} from './category-status';

/** Pad the last row so a lone card does not stretch across the full width. */
function buildGridData(categories, columns) {
  if (!categories.length) {
    return [];
  }

  const remainder = categories.length % columns;

  if (remainder === 0) {
    return categories;
  }

  return [
    ...categories,
    ...Array.from({ length: columns - remainder }, () => null),
  ];
}

/**
 * Responsive two/three-column category grid.
 *
 * Loading, error and empty states are handled here so the screen only has to
 * pass the real API data and navigation callbacks.
 */
export function CategoryGrid({
  status,
  categories,
  productCounts,
  columns,
  error,
  refreshing,
  onRefresh,
  onRetry,
  onSelectCategory,
}) {
  const { theme } = useAppTheme();
  const data = useMemo(
    () => buildGridData(categories, columns),
    [categories, columns]
  );

  if (status === 'loading') {
    return <CategoryLoadingState columns={columns} />;
  }

  if (status === 'error') {
    return <CategoryErrorState message={error} onRetry={onRetry} />;
  }

  if (categories.length === 0) {
    return <CategoryEmptyState onRetry={onRetry} />;
  }

  return (
    <FlatList
      key={columns}
      data={data}
      numColumns={columns}
      keyExtractor={(item, index) =>
        item?.slug ? String(item.slug) : `spacer-${index}`
      }
      renderItem={({ item }) =>
        item ? (
          <CategoryCard
            category={item}
            productCount={productCounts[item.slug] ?? 0}
            onPress={() => onSelectCategory?.(item)}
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
      contentContainerStyle={{
        paddingHorizontal: theme.layout.screenPadding,
        paddingTop: theme.spacing.md,
        paddingBottom: theme.spacing['2xl'],
      }}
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
  cell: {
    flex: 1,
    minWidth: 0,
  },
});
