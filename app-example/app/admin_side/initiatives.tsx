import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { styles } from './styles/admin-list.styles';

const initiatives = [
  {
    id: 'I-301',
    title: 'Moderation Sweep',
    detail: 'Resolve high-risk reports flagged today',
    owner: 'Trust Ops',
    status: 'In progress',
  },
  {
    id: 'I-296',
    title: 'Community Health Review',
    detail: 'Audit top channels for guideline drift',
    owner: 'Policy',
    status: 'Queued',
  },
  {
    id: 'I-289',
    title: 'AI Escalation Audit',
    detail: 'Validate unresolved AI support tickets',
    owner: 'Support',
    status: 'Reviewing',
  },
  {
    id: 'I-281',
    title: 'Event Partner Sync',
    detail: 'Confirm hackathon hosts for Q1',
    owner: 'Events',
    status: 'Scheduled',
  },
];

export default function Initiatives() {
  const { width } = useWindowDimensions();
  const gridGap = 12;
  const horizontalPadding = 20;
  const isTwoColumn = width >= 420;
  const availableWidth = Math.max(width - horizontalPadding * 2, 0);
  const cardWidth = isTwoColumn ? (availableWidth - gridGap) / 2 : availableWidth;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      <View style={styles.hero}>
        <View style={styles.heroGlow} />
        <View style={styles.heroGrid} />
        <Text style={styles.heroTitle}>Initiatives</Text>
        <Text style={styles.heroSubtitle}>Admin Focus Items</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>Ops Tracking</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Priority Work</Text>
        <Text style={styles.sectionSubtitle}>Tasks assigned to admin leads.</Text>
      </View>

      <View style={styles.cardGrid}>
        {initiatives.map((item) => (
          <Pressable
            key={item.id}
            style={({ pressed }) => [
              styles.entityCard,
              { width: cardWidth },
              pressed && styles.cardPressed,
            ]}>
            <View style={styles.entityHeader}>
              <View>
                <Text style={styles.entityTitle}>{item.title}</Text>
                <Text style={styles.entitySubtitle}>{item.detail}</Text>
              </View>
              <View style={styles.entityBadge}>
                <Text style={styles.entityBadgeText}>{item.status}</Text>
              </View>
            </View>
            <View style={styles.entityFooter}>
              <Text style={styles.entityMetaLabel}>Owner</Text>
              <Text style={styles.entityMetaValue}>{item.owner}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
