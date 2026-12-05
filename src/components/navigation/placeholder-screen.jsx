import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard, AppText } from '@/components/ui';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * Honest placeholder used by Favorites and Profile.
 *
 * It never fakes functionality: the screen explains that the feature belongs to
 * a later phase while the tab navigation itself is fully usable.
 */
export function PlaceholderScreen({
  title,
  subtitle,
  icon,
  cardTitle,
  message,
  hint,
}) {
  const { theme } = useAppTheme();

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: theme.layout.screenPadding,
          paddingTop: theme.spacing.lg,
          paddingBottom: theme.spacing['2xl'],
        }}>
        <View
          style={{
            width: '100%',
            maxWidth: 720,
            alignSelf: 'center',
          }}>
          <AppText
            variant="heading1"
            color="textPrimary"
            accessibilityRole="header">
            {title}
          </AppText>

          {subtitle ? (
            <AppText
              variant="bodyMedium"
              color="textSecondary"
              style={{ marginTop: theme.spacing.xs }}>
              {subtitle}
            </AppText>
          ) : null}

          <AppCard
            padding="xl"
            accessibilityLiveRegion="polite"
            style={[styles.card, { marginTop: theme.layout.sectionGap }]}>
            <Text allowFontScaling={false} style={styles.icon}>
              {icon}
            </Text>

            <AppText
              variant="heading3"
              color="textPrimary"
              align="center"
              style={{ marginTop: theme.spacing.sm }}>
              {cardTitle}
            </AppText>

            <AppText
              variant="bodyMedium"
              color="textSecondary"
              align="center"
              style={{ marginTop: theme.spacing.sm }}>
              {message}
            </AppText>

            {hint ? (
              <AppText
                variant="caption"
                color="textMuted"
                align="center"
                style={{ marginTop: theme.spacing.md }}>
                {hint}
              </AppText>
            ) : null}
          </AppCard>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  card: {
    alignItems: 'center',
  },
  icon: {
    fontSize: 44,
    lineHeight: 54,
  },
});
