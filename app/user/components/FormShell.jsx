import { Animated, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function FormShell({ title, subtitle, children, panelStyle }) {
  return (
    <View style={styles.wrapper}>
      <Animated.View style={[styles.panel, panelStyle]}>
        {title ? <Text style={styles.title}>{title}</Text> : null}
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        <View style={styles.divider} />
        <View style={styles.formStack}>{children}</View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
  },
  panel: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: 'rgba(10, 26, 36, 0.75)',
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
    gap: Spacing.sm,
  },
  title: {
    color: Colors.secondary,
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontSize: 16,
    fontFamily: Fonts.title,
    textShadowColor: Colors.panelAccent,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10,
  },
  subtitle: {
    color: Colors.panelAccent,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.panelBorder,
  },
  formStack: {
    gap: Spacing.sm,
  },
});
