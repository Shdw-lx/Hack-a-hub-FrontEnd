import { ScrollView, StyleSheet, Text, View } from 'react-native';

import BackNavigator from '../components/BackNavigator';
import BackgroundPulse from '../components/BackgroundPulse';
import MotionView from '../components/MotionView';
import useResponsive from '../components/useResponsive';
import ScreenTour from '../components/ScreenTour';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

const seedEvents = [
  {
    id: 'evt-1',
    title: 'New badge unlocked',
    description: 'Chatter badge unlocked for 10 messages.',
    time: 'Just now',
  },
  {
    id: 'evt-2',
    title: 'Post interaction',
    description: 'Someone liked your post about Hack-a-hub.',
    time: '2h ago',
  },
  {
    id: 'evt-3',
    title: 'Comment received',
    description: 'A new comment landed on your post.',
    time: 'Yesterday',
  },
];

export default function TerminalScreen({ onBack }) {
  const { contentStyle } = useResponsive();
  return (
    <BackNavigator onBack={onBack} title="Terminal" style={styles.container}>
      <BackgroundPulse />
      <ScrollView contentContainerStyle={[styles.content, contentStyle]}>
        <MotionView delay={40}>
          <Text style={styles.subtitle}>Recent signals tied to your activity.</Text>
        </MotionView>
        <View style={styles.list}>
          {seedEvents.map((event, index) => (
            <MotionView key={event.id} delay={120 + index * 60}>
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{event.title}</Text>
                  <Text style={styles.cardTime}>{event.time}</Text>
                </View>
                <Text style={styles.cardText}>{event.description}</Text>
              </View>
            </MotionView>
          ))}
        </View>
      </ScrollView>
      <ScreenTour
        screenKey="Terminal"
        title="Terminal Tour"
        items={[
          { icon: 'terminal', title: 'Signals', text: 'This is your activity feed: likes, comments, badges, messages.' },
          { icon: 'update', title: 'Updates', text: 'Open this tab to check what changed since your last session.' },
        ]}
      />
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
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  list: {
    gap: Spacing.sm,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.88)',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.title,
  },
  cardTime: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontFamily: Fonts.body,
  },
  cardText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
});
