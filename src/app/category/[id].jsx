import { useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppCard, AppText, LoadingIndicator } from '@/components/ui';
import { useCatalogData } from '@/hooks/use-catalog-data';
import { useAppTheme } from '@/providers/ThemeProvider';

function firstParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Phase 05 category route placeholder.
 *
 * The route is `/category/[id]` and receives the category's verified unique
 * slug (plus its Bengali name and icon for instant display). Phase 06 will
 * replace the body with the real product listing; navigation and params are
 * already final.
 */
export default function CategoryPlaceholderScreen() {
  const { theme } = useAppTheme();
  const router = useRouter();
  const params = useLocalSearchParams();

  const id = firstParam(params.id);
  const name = firstParam(params.name);
  const icon = firstParam(params.icon);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/categories');
    }
  }, [router]);

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: theme.layout.screenPadding,
            paddingVertical: theme.spacing.sm,
          },
        ]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="ফিরে যান"
          onPress={handleBack}
          hitSlop={10}
          style={({ pressed }) => [
            styles.backButton,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.full,
              opacity: pressed ? 0.6 : 1,
            },
          ]}>
          <SymbolView
            name={{
              ios: 'chevron.left',
              android: 'arrow_back',
              web: 'arrow_back',
            }}
            size={20}
            tintColor={theme.colors.textPrimary}
            fallback={
              <Text
                allowFontScaling={false}
                style={{ color: theme.colors.textPrimary, fontSize: 18 }}>
                ←
              </Text>
            }
          />
        </Pressable>

        <AppText
          variant="bodyLarge"
          color="textPrimary"
          style={{
            marginLeft: theme.spacing.md,
            fontFamily: theme.fonts.semibold,
          }}>
          ক্যাটাগরি
        </AppText>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: theme.layout.screenPadding,
          paddingTop: theme.spacing.lg,
          paddingBottom: theme.spacing['2xl'],
        }}>
        <View style={styles.content}>
          <AppCard
            padding="xl"
            accessibilityLiveRegion="polite"
            style={styles.card}>
            <Text allowFontScaling={false} style={styles.icon}>
              {icon || '🛒'}
            </Text>

            <CategoryName id={id} name={name} />

            <AppText
              variant="bodyMedium"
              color="textSecondary"
              align="center"
              style={{ marginTop: theme.spacing.sm }}>
              এই ক্যাটাগরির পণ্যের তালিকা পরবর্তী ফেজে আসছে।
            </AppText>

            <View
              style={[
                styles.badge,
                {
                  backgroundColor: theme.colors.primaryLight,
                  borderRadius: theme.radius.full,
                  marginTop: theme.spacing.md,
                },
              ]}>
              <AppText
                variant="caption"
                color="primaryDark"
                style={{ fontFamily: theme.fonts.semibold }}>
                পরবর্তী ফেজ: পণ্যের তালিকা
              </AppText>
            </View>

            <AppButton
              label="ক্যাটাগরিতে ফিরে যান"
              accessibilityLabel="সব ক্যাটাগরিতে ফিরে যান"
              onPress={handleBack}
              fullWidth
              style={{ marginTop: theme.spacing.xl }}
            />
          </AppCard>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function CategoryName({ id, name }) {
  const { theme } = useAppTheme();

  if (name) {
    return (
      <AppText
        variant="heading1"
        color="textPrimary"
        align="center"
        style={{ marginTop: theme.spacing.md }}>
        {name}
      </AppText>
    );
  }

  return <ResolvedCategoryName id={id} />;
}

/**
 * Deep-link fallback: resolve the Bengali name from the shared catalog cache.
 * Normal navigation passes `name`, so this does not make an extra request.
 */
function ResolvedCategoryName({ id }) {
  const { theme } = useAppTheme();
  const { status, categories } = useCatalogData();

  if (status === 'loading') {
    return (
      <LoadingIndicator
        label="ক্যাটাগরি লোড হচ্ছে..."
        style={{ marginTop: theme.spacing.md }}
      />
    );
  }

  const category = categories.find(
    (item) => item.slug === id || String(item.id) === String(id)
  );

  return (
    <AppText
      variant="heading1"
      color="textPrimary"
      align="center"
      style={{ marginTop: theme.spacing.md }}>
      {category?.nameBn ?? 'ক্যাটাগরি'}
    </AppText>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  card: {
    alignItems: 'center',
  },
  icon: {
    fontSize: 52,
    lineHeight: 62,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
});
