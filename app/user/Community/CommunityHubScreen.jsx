import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import BackgroundPulse from '../components/BackgroundPulse';
import MotionView from '../components/MotionView';
import useResponsive from '../components/useResponsive';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function CommunityHubScreen({ onOpenHackathons, onOpenTeams }) {
  const { contentStyle } = useResponsive();

  return (
    <View style={styles.container}>
      <BackgroundPulse />
      <ScrollView contentContainerStyle={[styles.content, contentStyle]}>
        <MotionView delay={40}>
          <View style={styles.header}>
            <Text style={styles.title}>Community Hub</Text>
            <Text style={styles.subtitle}>Explore hackathons and find teams to build with.</Text>
          </View>
        </MotionView>
        <View style={styles.grid}>
          <MotionView delay={120}>
            <Pressable onPress={onOpenHackathons} style={styles.card}>
              <Text style={styles.cardTitle}>Hackathons</Text>
              <Text style={styles.cardText}>
                Browse open challenges, timelines, and prize pools.
              </Text>
              <Text style={styles.cardCta}>View hackathons</Text>
            </Pressable>
          </MotionView>
          <MotionView delay={200}>
            <Pressable onPress={onOpenTeams} style={styles.card}>
              <Text style={styles.cardTitle}>Teams & Projects</Text>
              <Text style={styles.cardText}>
                Join teams, pitch a project, and recruit collaborators.
              </Text>
              <Text style={styles.cardCta}>Find a team</Text>
            </Pressable>
          </MotionView>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  header: {
    gap: Spacing.xs,
  },
  title: {
    color: Colors.secondary,
    fontSize: 22,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    textShadowColor: Colors.panelAccent,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  grid: {
    gap: Spacing.md,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.88)',
    padding: Spacing.lg,
    gap: Spacing.sm,
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.2,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  cardText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  cardCta: {
    color: Colors.panelAccent,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
});
