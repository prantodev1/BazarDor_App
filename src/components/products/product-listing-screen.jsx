import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/navigation/screen-header';
import { AppText } from '@/components/ui';
import { useProductList } from '@/hooks/use-products';
import { useTranslation } from '@/i18n';
import { formatCount } from '@/lib/format';
import { useAppTheme } from '@/providers/ThemeProvider';

import { ProductGrid } from './product-grid';
import { ProductNotFoundState } from './product-status';

/**
 * Product listing screen.
 *
 * Used by both `/category/[id]` (real category filtering) and `/products`
 * (all products). The screen owns data loading and navigation; the grid owns
 * layout and the loading/error/empty states.
 */
export function ProductListingScreen({
  categorySlug,
  categoryName,
  categoryIcon,
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const router = useRouter();

  const { status, data, error, errorCode, refreshing, refresh, retry } =
    useProductList({
      category: categorySlug,
      categoryName,
      categoryIcon,
    });

  const products = data?.products ?? [];
  const resolvedName = data?.category?.nameBn || categoryName;
  const title = categorySlug
    ? resolvedName || 'পণ্যের তালিকা'
    : 'সব পণ্য';

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(categorySlug ? '/categories' : '/home');
    }
  }, [router, categorySlug]);

  const handleSelectProduct = useCallback(
    (product) => {
      if (product?.id === null || product?.id === undefined) {
        return;
      }

      router.push({
        pathname: '/product/[id]',
        params: { id: String(product.id) },
      });
    },
    [router]
  );

  return (
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title={title} onBack={handleBack} />

      {status === 'success' && products.length > 0 ? (
        <View
          style={[
            styles.countRow,
            {
              paddingHorizontal: theme.layout.screenPadding,
              paddingTop: theme.spacing.sm,
            },
          ]}>
          <AppText variant="bodySmall" color="textSecondary">
            {t('মোট {count}টি পণ্য', { count: formatCount(products.length) })}
          </AppText>
        </View>
      ) : null}

      {status === 'error' && errorCode === 'not_found' ? (
        <ProductNotFoundState
          title={t('ক্যাটাগরিটি পাওয়া যায়নি')}
          message={t('এই ক্যাটাগরির কোনো তথ্য পাওয়া যাচ্ছে না। অন্য ক্যাটাগরি দেখুন।')}
          actionLabel={t('ক্যাটাগরিতে ফিরে যান')}
          onAction={handleBack}
        />
      ) : (
        <ProductGrid
          status={status}
          products={products}
          error={error}
          refreshing={refreshing}
          onRefresh={refresh}
          onRetry={retry}
          onSelectProduct={handleSelectProduct}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  countRow: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
});
