import { router } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryGrid } from '@/components/categories';
import { AppText } from '@/components/ui';
import { useCatalogData } from '@/hooks/use-catalog-data';
import { useTranslation } from '@/i18n';
import { formatCount } from '@/lib/format';
import { getCategoryProductCounts } from '@/lib/market';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * Phase 05 Categories screen.
 *
 * Shows the real API categories in a responsive grid. Product counts come from
 * the real `/products` payload; when a count is unavailable the card simply
 * omits it. Tapping a card opens the Phase 06 placeholder with the category's
 * verified unique slug.
 */
export default function CategoriesScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const {
    status,
    categories,
    products,
    error,
    refreshing,
    refresh,
    retry,
  } = useCatalogData();

  const columns = width >= 700 ? 3 : 2;
  const productCounts = useMemo(
    () => getCategoryProductCounts(products),
    [products]
  );

  const handleSelectCategory = useCallback((category) => {
    router.push({
      pathname: '/category/[id]',
      params: {
        id: category.slug,
        name: category.nameBn,
        icon: category.icon,
      },
    });
  }, []);

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        <View
          style={{
            paddingHorizontal: theme.layout.screenPadding,
            paddingTop: theme.spacing.lg,
          }}>
          <AppText
            variant="heading1"
            color="textPrimary"
            accessibilityRole="header">
            সকল ক্যাটাগরি
          </AppText>

          <AppText
            variant="bodyMedium"
            color="textSecondary"
            style={{ marginTop: theme.spacing.xs }}>
            আপনার প্রয়োজনীয় পণ্য খুঁজে নিন
          </AppText>

          {status === 'success' && categories.length > 0 ? (
            <AppText
              variant="caption"
              color="textMuted"
              style={{ marginTop: theme.spacing.sm }}>
              {t('{count}টি ক্যাটাগরি', {
                count: formatCount(categories.length),
              })}
            </AppText>
          ) : null}
        </View>

        <CategoryGrid
          status={status}
          categories={categories}
          productCounts={productCounts}
          columns={columns}
          error={error}
          refreshing={refreshing}
          onRefresh={refresh}
          onRetry={retry}
          onSelectCategory={handleSelectCategory}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
});
