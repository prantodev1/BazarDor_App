import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * AppContainer
 *
 * Shared screen shell:
 * - safe area support
 * - brand background color
 * - consistent horizontal padding
 * - optional vertical scrolling
 *
 * Use `scroll` for long screens; plain screens can leave it off.
 */
export function AppContainer({
  children,
  scroll = false,
  padded = true,
  edges = ['top', 'left', 'right'],
  background = 'background',
  contentContainerStyle,
  style,
  ...rest
}) {
  const { theme } = useAppTheme();
  const backgroundColor = theme.colors[background] ?? background;
  const padding = padded ? theme.layout.screenPadding : 0;

  if (scroll) {
    return (
      <SafeAreaView
        edges={edges}
        style={[styles.safeArea, { backgroundColor }, style]}
        {...rest}>
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            { paddingHorizontal: padding, paddingVertical: theme.spacing.lg },
            contentContainerStyle,
          ]}>
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.safeArea, { backgroundColor }, style]}
      {...rest}>
      <View
        style={[
          styles.content,
          { paddingHorizontal: padding, paddingVertical: theme.spacing.lg },
          contentContainerStyle,
        ]}>
        {children}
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
  },
});
