import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Platform, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ResetOnboardingButton } from '@/components/dev/reset-onboarding-button';
import {
  CategoryPreview,
  HomeEmptyState,
  HomeErrorState,
  HomeHeader,
  HomeLoadingState,
  HomeSearchBar,
  InlineNotice,
  MarketPriceSection,
  ProductCarousel,
} from '@/components/home';
import { AppText } from '@/components/ui';
import { useHomeData } from '@/hooks/use-home-data';
import { pickEssentialProducts } from '@/lib/market';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * Phase 04 Home screen.
 *
 * Sections: compact header -> search -> today's market snapshot -> category
 * preview -> neutral real-product carousel.
 *
 * "জনপ্রিয় পণ্য" is deliberately not used (the API has no popularity data) and
 * "সর্বশেষ আপডেট" is omitted (the API has no update timestamps). Actions that
 * have no destination in this phase show an honest inline note.
 */
export default function HomeScreen() {
  const { theme } = useAppTheme();
  const {
    status,
    categories,
    products,
    error,
    refreshError,
    dateLabel,
    refreshing,
    refresh,
    retry,
    dismissRefreshError,
  } = useHomeData();

  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState(null);

  const essentialProducts = useMemo(
    () => pickEssentialProducts(products, categories, 8),
    [products, categories]
  );

  const handleSearchSubmit = useCallback(() => {
    const trimmed = query.trim();

    setNotice(
      trimmed
        ? `"${trimmed}" লিখে সার্চ করার সুবিধা পরবর্তী ফেজে আসছে।`
        : 'পণ্য খোঁজার সুবিধা পরবর্তী ফেজে আসছে।'
    );
  }, [query]);

  const handleSeeAllCategories = useCallback(() => {
    router.navigate('/categories');
  }, []);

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

  const handleSeeAllProducts = useCallback(() => {
    router.push('/products');
  }, []);

  const handleSelectProduct = useCallback((product) => {
    if (product?.id === null || product?.id === undefined) {
      return;
    }

    router.push({
      pathname: '/product/[id]',
      params: { id: String(product.id) },
    });
  }, []);

  const noticeStyle = {
    marginHorizontal: theme.layout.screenPadding,
    marginTop: theme.spacing.md,
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: theme.spacing['2xl'] },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          Platform.OS === 'web' ? undefined : (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={theme.colors.primary}
              colors={[theme.colors.primary]}
              progressBackgroundColor={theme.colors.surface}
            />
          )
        }>
        <HomeHeader />

        <HomeSearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={handleSearchSubmit}
        />

        {notice ? (
          <InlineNotice
            message={notice}
            onDismiss={() => setNotice(null)}
            style={noticeStyle}
          />
        ) : null}

        {refreshError ? (
          <InlineNotice
            tone="warning"
            message={refreshError}
            onDismiss={dismissRefreshError}
            style={noticeStyle}
          />
        ) : null}

        {status === 'loading' ? <HomeLoadingState /> : null}

        {status === 'error' ? (
          <HomeErrorState message={error} onRetry={retry} />
        ) : null}

        {status === 'success' &&
        categories.length === 0 &&
        products.length === 0 ? (
          <HomeEmptyState onRetry={retry} />
        ) : null}

        {status === 'success' &&
        (categories.length > 0 || products.length > 0) ? (
          <>
            <MarketPriceSection
              products={products}
              categories={categories}
              dateLabel={dateLabel}
            />

            <CategoryPreview
              categories={categories}
              products={products}
              onSeeAll={handleSeeAllCategories}
              onSelectCategory={handleSelectCategory}
            />

            <ProductCarousel
              title="নিত্যপ্রয়োজনীয় পণ্য"
              subtitle="প্রতিটি ক্যাটাগরি থেকে একটি করে পণ্য"
              products={essentialProducts}
              onSeeAll={handleSeeAllProducts}
              onSelectProduct={handleSelectProduct}
            />
          </>
        ) : null}

        {status === 'success' ? (
          <AppText
            variant="caption"
            color="textMuted"
            align="center"
            style={{
              marginTop: theme.spacing['2xl'],
              paddingHorizontal: theme.layout.screenPadding,
            }}>
            দাম বাজারভেদে ভিন্ন হতে পারে।
          </AppText>
        ) : null}

        {__DEV__ ? (
          <View
            style={{
              alignItems: 'center',
              marginTop: theme.spacing.xl,
              paddingHorizontal: theme.layout.screenPadding,
            }}>
            <ResetOnboardingButton />
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
});
