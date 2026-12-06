import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppText } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { formatCount } from '@/lib/format';
import { getCategoryProductCounts } from '@/lib/market';
import { useAppTheme } from '@/providers/ThemeProvider';

import { SectionHeader } from './section-header';

/**
 * Horizontal category preview from the real `/categories` payload.
 *
 * Cards now open the Phase 06 category placeholder with the category's unique
 * slug. "সব দেখুন" opens the full Categories tab.
 */
export function CategoryPreview({
  categories,
  products,
  onSeeAll,
  onSelectCategory,
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const counts = getCategoryProductCounts(products);

  if (!categories.length) {
    return null;
  }

  return (
    <View style={{ marginTop: theme.layout.sectionGap }}>
      <View style={{ paddingHorizontal: theme.layout.screenPadding }}>
        <SectionHeader
          title={t('পণ্যের ক্যাটাগরি')}
          actionLabel={t('সব দেখুন')}
          onAction={onSeeAll}
        />
      </View>

      <FlatList
        data={categories}
        horizontal
        keyExtractor={(item, index) =>
          item.slug ? String(item.slug) : String(item.id ?? index)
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
        renderItem={({ item }) => (
          <CategoryItem
            category={item}
            count={counts[item.slug] ?? 0}
            onPress={() => onSelectCategory?.(item)}
          />
        )}
      />
    </View>
  );
}

function CategoryItem({ category, count, onPress }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const countLabel =
    count > 0
      ? t('{count}টি পণ্য', { count: formatCount(count) })
      : t('পণ্য নেই');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t('{name} ক্যাটাগরি', { name: category.nameBn })}, ${countLabel}`}
      accessibilityHint={t('ক্যাটাগরির পণ্যের তালিকা দেখতে খুলুন')}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          width: 92,
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.large,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: theme.spacing.md,
          opacity: pressed ? 0.68 : 1,
        },
      ]}>
      <View
        style={[
          styles.iconBubble,
          {
            backgroundColor: theme.colors.primaryLight,
            borderRadius: theme.radius.medium,
          },
        ]}>
        <Text allowFontScaling={false} style={styles.icon}>
          {category.icon || '🛒'}
        </Text>
      </View>

      <AppText
        variant="bodySmall"
        color="textPrimary"
        align="center"
        numberOfLines={1}
        style={[styles.name, { fontFamily: theme.fonts.semibold }]}>
        {category.nameBn}
      </AppText>

      <AppText
        variant="caption"
        color="textMuted"
        align="center"
        numberOfLines={1}
        style={{ marginTop: 2 }}>
        {countLabel}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  listContent: {
    alignItems: 'stretch',
  },
  card: {
    minHeight: 112,
    alignItems: 'center',
    borderWidth: 1,
  },
  iconBubble: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 22,
  },
  name: {
    marginTop: 8,
  },
});
