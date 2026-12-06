import { router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogo } from '@/components/brand/BrandLogo';
import { OnboardingIllustration } from '@/components/onboarding/OnboardingIllustration';
import { AppButton, AppText } from '@/components/ui';
import { onboardingSlides } from '@/constants/onboarding';
import { useTranslation } from '@/i18n';
import { completeOnboarding } from '@/lib/onboarding-storage';
import { useAppTheme } from '@/providers/ThemeProvider';

const SLIDE_COUNT = onboardingSlides.length;

/**
 * 3-slide onboarding.
 *
 * Uses a native paged ScrollView (no extra dependency), with tappable dots,
 * swipe navigation, skip, previous and a final "শুরু করুন" action. Completion
 * is persisted before navigating to the app entry route.
 */
export default function OnboardingScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { width } = useWindowDimensions();

  const scrollRef = useRef(null);
  const completingRef = useRef(false);

  const [index, setIndex] = useState(0);
  const [completing, setCompleting] = useState(false);

  const isLast = index === SLIDE_COUNT - 1;

  const goToSlide = useCallback(
    (nextIndex) => {
      const clamped = Math.min(SLIDE_COUNT - 1, Math.max(0, nextIndex));
      setIndex(clamped);
      scrollRef.current?.scrollTo({ x: clamped * width, animated: true });
    },
    [width]
  );

  const finish = useCallback(async () => {
    if (completingRef.current) {
      return;
    }

    completingRef.current = true;
    setCompleting(true);

    // The helper never throws; on failure we still let the user into the app.
    await completeOnboarding();
    router.replace('/home');
  }, []);

  const handleNext = useCallback(() => {
    if (isLast) {
      finish();
      return;
    }
    goToSlide(index + 1);
  }, [finish, goToSlide, index, isLast]);

  const handleScroll = useCallback(
    (event) => {
      const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
      const clamped = Math.min(SLIDE_COUNT - 1, Math.max(0, nextIndex));
      setIndex((current) => (current === clamped ? current : clamped));
    },
    [width]
  );

  return (
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { paddingHorizontal: theme.layout.screenPadding }]}>
        <BrandLogo size={40} />

        <AppText
          variant="heading3"
          color="textPrimary"
          numberOfLines={1}
          style={[styles.brandName, { marginLeft: theme.spacing.sm }]}>
          বাজার দর
        </AppText>

        <View style={styles.spacer} />

        <View style={styles.skipSlot}>
          {!isLast ? (
            <AppButton
              variant="ghost"
              size="sm"
              label="এড়িয়ে যান"
              onPress={finish}
              disabled={completing}
              accessibilityLabel="অনবোর্ডিং এড়িয়ে যান"
            />
          ) : null}
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={32}
        style={styles.pager}>
        {onboardingSlides.map((slide) => (
          <View key={slide.id} style={{ width }}>
            <ScrollView
              contentContainerStyle={[
                styles.slideContent,
                { paddingHorizontal: theme.layout.screenPadding },
              ]}
              showsVerticalScrollIndicator={false}>
              <View style={styles.slideInner}>
                <OnboardingIllustration variant={slide.illustration} />

                <View
                  style={[
                    styles.eyebrow,
                    {
                      backgroundColor: theme.colors.primaryLight,
                      borderRadius: theme.radius.full,
                      paddingHorizontal: theme.spacing.md,
                      paddingVertical: theme.spacing.xs + 2,
                      marginTop: theme.spacing.xl,
                    },
                  ]}>
                  <AppText variant="caption" color="primaryDark">
                    {slide.eyebrow}
                  </AppText>
                </View>

                <AppText
                  variant="heading2"
                  color="textPrimary"
                  align="center"
                  style={{ marginTop: theme.spacing.md }}>
                  {slide.title}
                </AppText>

                <AppText
                  variant="bodyLarge"
                  color="textSecondary"
                  align="center"
                  style={{ marginTop: theme.spacing.sm }}>
                  {slide.description}
                </AppText>
              </View>
            </ScrollView>
          </View>
        ))}
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingHorizontal: theme.layout.screenPadding,
            paddingBottom: theme.spacing.md,
            gap: theme.spacing.lg,
          },
        ]}>
        <View style={[styles.dots, { gap: theme.spacing.xs }]}>
          {onboardingSlides.map((slide, dotIndex) => {
            const active = dotIndex === index;

            return (
              <Pressable
                key={slide.id}
                onPress={() => goToSlide(dotIndex)}
                accessibilityRole="button"
                accessibilityLabel={t('স্লাইড {index}: {eyebrow}', {
                  index: dotIndex + 1,
                  eyebrow: t(slide.eyebrow),
                })}
                accessibilityState={{ selected: active }}
                hitSlop={10}
                style={styles.dotButton}>
                <View
                  style={[
                    styles.dot,
                    {
                      width: active ? 24 : 8,
                      backgroundColor: active
                        ? theme.colors.primary
                        : theme.colors.borderStrong,
                    },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.actions, { gap: theme.spacing.md }]}>
          {index > 0 ? (
            <AppButton
              variant="outline"
              label="আগের"
              onPress={() => goToSlide(index - 1)}
              disabled={completing}
              accessibilityLabel="আগের স্লাইডে যান"
              style={styles.actionButton}
            />
          ) : null}

          <AppButton
            label={isLast ? 'শুরু করুন' : 'পরবর্তী'}
            onPress={handleNext}
            loading={isLast && completing}
            disabled={completing}
            accessibilityLabel={isLast ? 'বাজার দর শুরু করুন' : 'পরবর্তী স্লাইডে যান'}
            style={styles.actionButton}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  brandName: {
    flexShrink: 1,
  },
  spacer: {
    flex: 1,
  },
  skipSlot: {
    minWidth: 96,
    alignItems: 'flex-end',
  },
  pager: {
    flex: 1,
  },
  slideContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 16,
  },
  slideInner: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    alignItems: 'center',
  },
  eyebrow: {
    alignSelf: 'center',
  },
  footer: {
    paddingTop: 8,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotButton: {
    minWidth: 16,
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    flex: 1,
  },
});
