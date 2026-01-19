import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useMemo, useState } from 'react';

import MotionView from '../components/MotionView';
import BackgroundPulse from '../components/BackgroundPulse';
import useResponsive from '../components/useResponsive';
import InputField from '../components/InputField';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

const defaultHackathons = [
  {
    id: 'hack-1',
    title: 'Neon City Jam',
    date: 'Oct 12 - Oct 20',
    status: 'Open',
    meta: 'Remote • 8 days',
    description: 'Build experimental social tools for builders.',
    prizes: '$5k prize pool + investor demo',
    stack: 'React, Node, Firebase',
  },
  {
    id: 'hack-2',
    title: 'Signal Sprint',
    date: 'Nov 02 - Nov 06',
    status: 'Registering',
    meta: 'Hybrid • 4 days',
    description: 'Shipping real-time collaboration prototypes.',
    prizes: 'Incubator slots + $2k in credits',
    stack: 'React Native, WebSockets',
  },
  {
    id: 'hack-3',
    title: 'AI Co-pilot Week',
    date: 'Dec 01 - Dec 08',
    status: 'Upcoming',
    meta: 'Remote • 7 days',
    description: 'Launch AI copilots for everyday workflows.',
    prizes: '$10k prize pool + API credits',
    stack: 'OpenAI, Next.js',
  },
];

export default function HackathonListScreen({ onOpenDetail, hackathons = defaultHackathons }) {
  const { contentStyle } = useResponsive();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) {
      return hackathons;
    }
    return hackathons.filter((event) => {
      const haystack = [
        event?.title,
        event?.meta,
        event?.description,
        event?.stack,
        event?.prizes,
        event?.date,
        event?.status,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [hackathons, query]);

  const hasHackathons = results.length > 0;
  return (
    <View style={styles.container}>
      <BackgroundPulse />
      <ScrollView style={styles.container} contentContainerStyle={[styles.content, contentStyle]}>
        <MotionView delay={40}>
          <Text style={styles.title}>Hackathons</Text>
        </MotionView>
        <MotionView delay={80}>
          <InputField
            label="Search"
            placeholder="Search hackathons"
            value={query}
            onChangeText={setQuery}
          />
        </MotionView>
        <View style={styles.list}>
          {hasHackathons ? (
            results.map((event, index) => (
              <MotionView key={event.id} delay={120 + index * 70}>
                <Pressable onPress={onOpenDetail}>
                  <View style={styles.card}>
                    <Text style={styles.eventTitle}>{event.title}</Text>
                    <Text style={styles.eventMeta}>
                      {event.date} • {event.status}
                    </Text>
                  </View>
                </Pressable>
              </MotionView>
            ))
          ) : (
            <MotionView delay={120}>
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>No hackathons yet</Text>
                <Text style={styles.emptyText}>
                  Upcoming events will appear here.
                </Text>
              </View>
            </MotionView>
          )}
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
  eventTitle: {
    color: Colors.textPrimary,
    fontFamily: Fonts.body,
  },
  eventMeta: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
    fontFamily: Fonts.body,
  },
});
