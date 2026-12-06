import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppText, LoadingIndicator } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

/** Animated skeleton grid shown while the first catalog request is in flight. */
export function CategoryLoadingState({ columns = 2 }) {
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
        label={t('ক্যাটাগরি লোড হচ্ছে...')}
        style={{ paddingVertical: theme.spacing.sm }}
      />

      <Animated.View
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ opacity, marginTop: theme.spacing.lg }}>
        {[0, 1, 2].map((row) => (
          <View
            key={row}
            style={[styles.row, { gap: theme.spacing.md, marginBottom: theme.spacing.md }]}>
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

/** Initial error state with a retry action. */
export function CategoryErrorState({ message, onRetry }) {
  const { t } = useTranslation();

  return (
    <CategoryStateCard
      icon="⚠️"
      title={t('ক্যাটাগরি লোড করা যায়নি')}
      message={
        message ||
        'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
      }
      onRetry={onRetry}
    />
  );
}

/** Honest empty state when the API succeeds but returns no categories. */
export function CategoryEmptyState({ onRetry }) {
  const { t } = useTranslation();

  return (
    <CategoryStateCard
      icon="🗂️"
      title={t('কোনো ক্যাটাগরি পাওয়া যায়নি')}
      message={t('API এখন কোনো ক্যাটাগরি ফেরত দিচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।')}
      onRetry={onRetry}
    />
  );
}

function CategoryStateCard({ icon, title, message, onRetry }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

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

        <AppButton
          label={t('আবার চেষ্টা করুন')}
          accessibilityLabel={t('ক্যাটাগরি আবার লোড করুন')}
          onPress={onRetry}
          fullWidth
          style={{ marginTop: theme.spacing.lg }}
        />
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
    height: 136,
  },
  stateCard: {
    alignItems: 'center',
  },
  stateIcon: {
    fontSize: 34,
    marginBottom: 8,
  },
});
