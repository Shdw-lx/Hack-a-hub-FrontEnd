import { ScrollView, StyleSheet, Text, View } from 'react-native';

import BackNavigator from '../components/BackNavigator';
import BackgroundPulse from '../components/BackgroundPulse';
import MotionView from '../components/MotionView';
import useResponsive from '../components/useResponsive';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function CallHistoryScreen({ onBack }) {
  const { contentStyle } = useResponsive();
  const callHistory = [];
  const hasHistory = callHistory.length > 0;
  return (
    <BackNavigator onBack={onBack} title="Call History" style={styles.container}>
      <BackgroundPulse />
      <ScrollView style={styles.container} contentContainerStyle={[styles.content, contentStyle]}>
        {hasHistory ? (
          callHistory.map((call, index) => (
            <MotionView key={call.id} delay={80 + index * 70}>
              <View style={styles.card}>
                <View>
                  <Text style={styles.name}>{call.name}</Text>
                  <Text style={styles.meta}>
                    {call.type} · {call.duration}
                  </Text>
                </View>
                <Text style={styles.time}>{call.time}</Text>
              </View>
            </MotionView>
          ))
        ) : (
          <MotionView delay={80}>
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No call history</Text>
              <Text style={styles.emptyText}>
                Your recent calls will show up once you start one.
              </Text>
            </View>
          </MotionView>
        )}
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
    gap: Spacing.sm,
  },
  card: {
    backgroundColor: 'rgba(16, 22, 30, 0.72)',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  name: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.body,
  },
  meta: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
    fontFamily: Fonts.body,
  },
  time: {
    color: Colors.secondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
});
