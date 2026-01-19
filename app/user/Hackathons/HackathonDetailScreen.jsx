import { ScrollView, StyleSheet, Text, View } from 'react-native';

import BackgroundPulse from '../components/BackgroundPulse';
import NeonButton from '../components/NeonButton';
import BackNavigator from '../components/BackNavigator';
import MotionView from '../components/MotionView';
import useResponsive from '../components/useResponsive';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function HackathonDetailScreen({ onBack, hackathon }) {
  const { contentStyle } = useResponsive();
  const hasHackathon = Boolean(hackathon);
  return (
    <BackNavigator onBack={onBack} style={styles.container}>
      <BackgroundPulse />
      <ScrollView contentContainerStyle={[styles.content, contentStyle]}>
        <MotionView delay={60}>
          {hasHackathon ? (
            <View style={styles.card}>
              <Text style={styles.title}>{hackathon.title}</Text>
              <Text style={styles.meta}>{hackathon.meta}</Text>
              <Text style={styles.description}>{hackathon.description}</Text>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Prizes</Text>
                <Text style={styles.sectionText}>{hackathon.prizes}</Text>
              </View>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Stack Focus</Text>
                <Text style={styles.sectionText}>{hackathon.stack}</Text>
              </View>
              <NeonButton label="Join Hackathon" onPress={() => {}} />
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No details yet</Text>
              <Text style={styles.emptyText}>
                Select a hackathon to see its details here.
              </Text>
            </View>
          )}
        </MotionView>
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
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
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
  meta: {
    color: Colors.secondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  description: {
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    fontFamily: Fonts.body,
  },
  section: {
    marginTop: Spacing.sm,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.body,
  },
  sectionText: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
    fontFamily: Fonts.body,
  },
});
