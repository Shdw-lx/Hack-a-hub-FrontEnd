import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { styles } from './styles/admin-list.styles';

const aiSessions = [
  { id: 'AI-88', label: 'Helpful Replies', note: 'Last 24h', value: '92%', owner: 'Quality' },
  { id: 'AI-81', label: 'Escalations', note: 'Manual review', value: '34', owner: 'Support' },
  { id: 'AI-76', label: 'Avg Response', note: 'Last hour', value: '18s', owner: 'Runtime' },
  { id: 'AI-72', label: 'Cooldown Triggers', note: 'Rate limits', value: '12', owner: 'Safety' },
];

export default function AiOps() {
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
        <Text style={styles.heroTitle}>AI Operations</Text>
        <Text style={styles.heroSubtitle}>Assistant Health</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>Live</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Session Pulse</Text>
        <Text style={styles.sectionSubtitle}>Model quality and escalation stats.</Text>
      </View>

      <View style={styles.cardGrid}>
        {aiSessions.map((item) => (
          <Pressable
            key={item.id}
            style={({ pressed }) => [
              styles.entityCard,
              { width: cardWidth },
              pressed && styles.cardPressed,
            ]}>
            <View style={styles.entityHeader}>
              <View>
                <Text style={styles.entityTitle}>{item.label}</Text>
                <Text style={styles.entitySubtitle}>{item.note}</Text>
              </View>
              <View style={styles.entityBadge}>
                <Text style={styles.entityBadgeText}>{item.value}</Text>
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
