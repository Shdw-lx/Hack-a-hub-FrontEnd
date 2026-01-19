import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useMemo, useState } from 'react';
import { MaterialIcons } from '@expo/vector-icons';

import BackNavigator from '../components/BackNavigator';
import BackgroundPulse from '../components/BackgroundPulse';
import MotionView from '../components/MotionView';
import InputField from '../components/InputField';
import useResponsive from '../components/useResponsive';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

const seedTeams = [
  {
    id: 'team-1',
    title: 'Realtime Builders',
    focus: 'Full-stack • React Native',
    summary: 'Looking for a backend teammate to wire WebSocket chat.',
    status: 'Recruiting',
  },
  {
    id: 'team-2',
    title: 'HackAI Core',
    focus: 'AI • Product',
    summary: 'Need a prompt engineer for onboarding flows.',
    status: 'Recruiting',
  },
  {
    id: 'team-3',
    title: 'Launch Squad',
    focus: 'Design • Marketing',
    summary: 'Ship the demo deck, landing page, and launch assets.',
    status: 'Open',
  },
];

export default function TeamsProjectsScreen({ onBack }) {
  const { contentStyle } = useResponsive();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) {
      return seedTeams;
    }
    return seedTeams.filter((team) => {
      const haystack = [team.title, team.focus, team.summary, team.status]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [query]);

  return (
    <BackNavigator onBack={onBack} title="Teams & Projects" style={styles.container}>
      <BackgroundPulse />
      <ScrollView contentContainerStyle={[styles.content, contentStyle]}>
        <MotionView delay={40}>
          <InputField
            label="Search"
            placeholder="Search teams or projects"
            value={query}
            onChangeText={setQuery}
          />
        </MotionView>
        <View style={styles.list}>
          {results.map((team, index) => (
            <MotionView key={team.id} delay={120 + index * 60}>
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{team.title}</Text>
                  <View style={styles.statusPill}>
                    <MaterialIcons name="bolt" size={14} color={Colors.secondary} />
                    <Text style={styles.statusText}>{team.status}</Text>
                  </View>
                </View>
                <Text style={styles.cardFocus}>{team.focus}</Text>
                <Text style={styles.cardSummary}>{team.summary}</Text>
                <Pressable style={styles.joinButton}>
                  <Text style={styles.joinText}>Request to join</Text>
                </Pressable>
              </View>
            </MotionView>
          ))}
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
    gap: Spacing.lg,
  },
  list: {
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
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontFamily: Fonts.title,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: Colors.surfaceGlow,
  },
  statusText: {
    color: Colors.secondary,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    fontFamily: Fonts.display,
  },
  cardFocus: {
    color: Colors.secondary,
    fontSize: 12,
    fontFamily: Fonts.display,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  cardSummary: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  joinButton: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: Colors.panelAccent,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  joinText: {
    color: Colors.panelAccent,
    textTransform: 'uppercase',
    fontSize: 11,
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
});
