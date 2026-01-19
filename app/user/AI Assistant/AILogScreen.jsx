import { ScrollView, StyleSheet, Text, View } from 'react-native';

import BackgroundPulse from '../components/BackgroundPulse';
import BackNavigator from '../components/BackNavigator';
import MotionView from '../components/MotionView';
import useResponsive from '../components/useResponsive';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function AILogScreen({ onBack, route }) {
  const { contentStyle } = useResponsive();
  const logs = route?.params?.logs ?? [];
  const hasLogs = logs.length > 0;
  return (
    <BackNavigator onBack={onBack} style={styles.container}>
      <BackgroundPulse />
      <ScrollView contentContainerStyle={[styles.content, contentStyle]}>
        <MotionView delay={40}>
          <Text style={styles.title}>AI Logs</Text>
        </MotionView>
        <View style={styles.list}>
          {hasLogs ? (
            logs.map((item, index) => (
              <MotionView key={item.id} delay={120 + index * 70}>
                <View style={styles.card}>
                  <Text style={styles.topic}>{item.topic}</Text>
                  <Text style={styles.time}>
                    {item.from ? `${item.from} · ` : ''}
                    {item.time}
                  </Text>
                </View>
              </MotionView>
            ))
          ) : (
            <MotionView delay={120}>
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>No logs yet</Text>
                <Text style={styles.emptyText}>
                  Ask the assistant to generate a new log entry.
                </Text>
              </View>
            </MotionView>
          )}
        </View>
      </ScrollView>
    </BackNavigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  title: {
    color: Colors.secondary,
    fontSize: 20,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    textShadowColor: Colors.panelAccent,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10,
  },
  list: {
    gap: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  emptyCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.8)',
    padding: Spacing.xl,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 12,
    textAlign: 'center',
    fontFamily: Fonts.body,
  },
  topic: {
    color: Colors.textPrimary,
    fontFamily: Fonts.body,
  },
  time: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
    fontFamily: Fonts.body,
  },
});
