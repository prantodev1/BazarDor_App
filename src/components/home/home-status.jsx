import { useEffect, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AppButton, AppCard, AppText, LoadingIndicator } from '@/components/ui';
import { useTranslation } from '@/i18n';
import { useAppTheme } from '@/providers/ThemeProvider';

/** Skeleton layout shown while the first API request is in flight. */
export function HomeLoadingState() {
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

  const bone = { backgroundColor: theme.colors.border };

  return (
    <View
      style={{
        paddingHorizontal: theme.layout.screenPadding,
        marginTop: theme.layout.sectionGap,
      }}>
      <LoadingIndicator
        label={t('বাজারদর লোড হচ্ছে...')}
        style={{ paddingVertical: theme.spacing.sm }}
      />

      <Animated.View
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ opacity }}>
        <View style={[styles.bone, styles.titleBone, bone]} />
        <View style={[styles.bone, styles.subtitleBone, bone]} />

        <View style={[styles.bone, styles.heroBone, bone]} />

        <View style={[styles.bone, styles.sectionBone, bone]} />

        <View style={[styles.row, { marginTop: theme.spacing.md }]}>
          {[0, 1, 2, 3].map((key) => (
            <View
              key={key}
              style={[styles.bone, styles.categoryBone, bone]}
            />
          ))}
        </View>

        <View style={[styles.bone, styles.sectionBone, bone]} />

        <View style={[styles.row, { marginTop: theme.spacing.md }]}>
          <View style={[styles.bone, styles.productBone, bone]} />
          <View style={[styles.bone, styles.productBone, bone]} />
        </View>
      </Animated.View>
    </View>
  );
}

/** Initial error state with a retry action. */
export function HomeErrorState({ message, onRetry }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View
      style={{
        paddingHorizontal: theme.layout.screenPadding,
        marginTop: theme.layout.sectionGap,
      }}>
      <AppCard
        padding="lg"
        style={styles.stateCard}
        accessibilityLiveRegion="polite">
        <Text allowFontScaling={false} style={styles.stateIcon}>
          ⚠️
        </Text>

        <AppText variant="heading3" color="textPrimary" align="center">
          {t('বাজারদর লোড করা যায়নি')}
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
          accessibilityLabel={t('বাজারদর আবার লোড করুন')}
          onPress={onRetry}
          fullWidth
          style={{ marginTop: theme.spacing.lg }}
        />
      </AppCard>
    </View>
  );
}

/** Honest empty state when the API succeeds but returns no products/categories. */
export function HomeEmptyState({ onRetry }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View
      style={{
        paddingHorizontal: theme.layout.screenPadding,
        marginTop: theme.layout.sectionGap,
      }}>
      <AppCard
        padding="lg"
        style={styles.stateCard}
        accessibilityLiveRegion="polite">
        <Text allowFontScaling={false} style={styles.stateIcon}>
          🛒
        </Text>

        <AppText variant="heading3" color="textPrimary" align="center">
          {t('কোনো পণ্যের তথ্য পাওয়া যায়নি')}
        </AppText>

        <AppText
          variant="bodySmall"
          color="textSecondary"
          align="center"
          style={{ marginTop: theme.spacing.sm }}>
          {t('API এখন কোনো পণ্য বা ক্যাটাগরি ফেরত দিচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।')}
        </AppText>

        <AppButton
          label={t('আবার চেষ্টা করুন')}
          accessibilityLabel={t('পণ্যের তথ্য আবার লোড করুন')}
          onPress={onRetry}
          fullWidth
          style={{ marginTop: theme.spacing.lg }}
        />
      </AppCard>
    </View>
  );
}

/**
 * Inline, dismissible note. Used for:
 * - "coming in a later phase" actions (search / সব দেখুন)
 * - a failed pull-to-refresh while existing data stays visible
 */
export function InlineNotice({ message, onDismiss, tone = 'info', style }) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const isWarning = tone === 'warning';

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.notice,
        {
          backgroundColor: isWarning
            ? theme.colors.priceUpSoft
            : theme.colors.primaryLight,
          borderColor: isWarning ? theme.colors.priceUp : theme.colors.primary,
          borderRadius: theme.radius.medium,
          paddingVertical: theme.spacing.sm,
          paddingHorizontal: theme.spacing.md,
        },
        style,
      ]}>
      <Text allowFontScaling={false} style={styles.noticeIcon}>
        {isWarning ? '⚠️' : 'ℹ️'}
      </Text>

      <AppText
        variant="bodySmall"
        color={isWarning ? 'priceUp' : 'primaryDark'}
        style={{ flex: 1, marginHorizontal: theme.spacing.sm }}>
        {message}
      </AppText>

      {onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('বার্তা বন্ধ করুন')}
          onPress={onDismiss}
          hitSlop={10}
          style={({ pressed }) => ({ opacity: pressed ? 0.55 : 1 })}>
          <AppText variant="caption" color="textSecondary">
            ✕
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bone: {
    borderRadius: 8,
  },
  titleBone: {
    width: '45%',
    height: 22,
  },
  subtitleBone: {
    width: '68%',
    height: 12,
    marginTop: 10,
  },
  heroBone: {
    width: '100%',
    height: 176,
    borderRadius: 24,
    marginTop: 16,
  },
  sectionBone: {
    width: '38%',
    height: 18,
    marginTop: 28,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  categoryBone: {
    width: 72,
    height: 84,
    borderRadius: 18,
  },
  productBone: {
    flex: 1,
    height: 190,
    borderRadius: 18,
  },
  stateCard: {
    alignItems: 'center',
  },
  stateIcon: {
    fontSize: 34,
    marginBottom: 8,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  noticeIcon: {
    fontSize: 14,
  },
});
