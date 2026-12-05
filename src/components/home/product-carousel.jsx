import { FlatList, StyleSheet, View } from 'react-native';

import { AppCard, AppText } from '@/components/ui';
import { useAppTheme } from '@/providers/ThemeProvider';

import { ProductCard } from './product-card';
import { SectionHeader } from './section-header';

/**
 * Horizontal real-product carousel.
 *
 * The Home screen passes a neutral title ("নিত্যপ্রয়োজনীয় পণ্য") because the
 * API has no popularity field.
 */
export function ProductCarousel({ title, subtitle, products }) {
  const { theme } = useAppTheme();

  return (
    <View style={{ marginTop: theme.layout.sectionGap }}>
      <View style={{ paddingHorizontal: theme.layout.screenPadding }}>
        <SectionHeader title={title} subtitle={subtitle} />
      </View>

      {products.length > 0 ? (
        <FlatList
          data={products}
          horizontal
          keyExtractor={(item, index) =>
            item.id !== null && item.id !== undefined
              ? String(item.id)
              : String(item.slug ?? index)
          }
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            {
              paddingHorizontal: theme.layout.screenPadding,
              paddingTop: theme.spacing.md,
              gap: theme.spacing.md,
            },
          ]}
          renderItem={({ item }) => <ProductCard product={item} />}
        />
      ) : (
        <View
          style={{
            paddingHorizontal: theme.layout.screenPadding,
            marginTop: theme.spacing.md,
          }}>
          <AppCard padding="md">
            <AppText variant="bodySmall" color="textSecondary" align="center">
              এই মুহূর্তে পণ্যের তথ্য পাওয়া যায়নি।
            </AppText>
          </AppCard>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  listContent: {
    alignItems: 'stretch',
  },
});
