import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppText, LoadingIndicator } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

/** Animated skeleton grid shown while the first product request is in flight. */
export function ProductLoadingState({ columns = 2 }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const [opacity] = useState(() => new Animated.Value(0.5));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.95,
          duration: 750,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(opacity, {
          toValue: 0.5,
          duration: 750,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [opacity]);

  return (
    <View
      style={{
        paddingHorizontal: theme.layout.screenPadding,
        paddingTop: theme.spacing.lg,
      }}>
      <LoadingIndicator
        label={t('পণ্য লোড হচ্ছে...')}
        style={{ paddingVertical: theme.spacing.sm }}
      />

      <Animated.View
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ opacity, marginTop: theme.spacing.lg }}>
        {[0, 1].map((row) => (
          <View
            key={row}
            style={[
              styles.row,
              {
                gap: theme.spacing.md,
                marginBottom: theme.spacing.md,
              },
            ]}>
            {Array.from({ length: columns }).map((_, column) => (
              <View
                key={column}
                style={[
                  styles.bone,
                  {
                    backgroundColor: theme.colors.border,
                    borderRadius: theme.radius.large,
                  },
                ]}
              />
            ))}
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

/** Network/API error with a retry action. */
export function ProductErrorState({ message, onRetry }) {
  const { t } = useTranslation();

  return (
    <ProductStateCard
      icon="⚠️"
      title={t('পণ্য লোড করা যায়নি')}
      message={message || 'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'}
      actionLabel={t('আবার চেষ্টা করুন')}
      onAction={onRetry}
    />
  );
}

/** API succeeded but the category (or the whole catalog) has no products. */
export function ProductEmptyState({ message, onRetry }) {
  const { t } = useTranslation();

  return (
    <ProductStateCard
      icon="🛒"
      title={t('কোনো পণ্য পাওয়া যায়নি')}
      message={
        message ||
        'এই মুহূর্তে কোনো পণ্যের তথ্য পাওয়া যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।'
      }
      actionLabel={t('আবার চেষ্টা করুন')}
      onAction={onRetry}
    />
  );
}

/** Invalid product/category ID, or an item that disappeared from the API. */
export function ProductNotFoundState({
  title = 'পণ্যটি পাওয়া যায়নি',
  message = 'এই পণ্যটি আর পাওয়া যাচ্ছে না। অন্য পণ্য দেখুন।',
  actionLabel = 'ফিরে যান',
  onAction,
}) {
  return (
    <ProductStateCard
      icon="🔎"
      title={title}
      message={message}
      actionLabel={actionLabel}
      onAction={onAction}
    />
  );
}

function ProductStateCard({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}) {
  const { theme } = useAppTheme();

  return (
    <View
      style={{
        paddingHorizontal: theme.layout.screenPadding,
        paddingTop: theme.layout.sectionGap,
      }}>
      <AppCard
        padding="lg"
        style={styles.stateCard}
        accessibilityLiveRegion="polite">
        <Text allowFontScaling={false} style={styles.stateIcon}>
          {icon}
        </Text>

        <AppText variant="heading3" color="textPrimary" align="center">
          {title}
        </AppText>

        <AppText
          variant="bodySmall"
          color="textSecondary"
          align="center"
          style={{ marginTop: theme.spacing.sm }}>
          {message}
        </AppText>

        {onAction ? (
          <AppButton
            label={actionLabel}
            accessibilityLabel={actionLabel}
            onPress={onAction}
            fullWidth
            style={{ marginTop: theme.spacing.lg }}
          />
        ) : null}
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  bone: {
    flex: 1,
    height: 260,
  },
  stateCard: {
    alignItems: 'center',
  },
  stateIcon: {
    fontSize: 34,
    marginBottom: 8,
  },
});
