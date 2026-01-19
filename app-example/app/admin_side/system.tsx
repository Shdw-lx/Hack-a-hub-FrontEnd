import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { styles } from './styles/admin-list.styles';

const systemSignals = [
  { id: 'S-120', label: 'Auth Uptime', note: 'Stable', value: '99.98%', owner: 'Identity' },
  { id: 'S-114', label: 'Firestore Ops', note: 'Hot', value: '2.4k/s', owner: 'Data' },
  { id: 'S-108', label: 'Realtime Rooms', note: 'Normal', value: '312', owner: 'Realtime' },
  { id: 'S-102', label: 'AI Latency', note: 'Degraded', value: '460ms', owner: 'AI' },
];

export default function SystemSignals() {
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
        <Text style={styles.heroTitle}>System Signals</Text>
        <Text style={styles.heroSubtitle}>Platform Health</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>Realtime</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Infrastructure</Text>
        <Text style={styles.sectionSubtitle}>Live operational metrics.</Text>
      </View>

      <View style={styles.cardGrid}>
        {systemSignals.map((signal) => (
          <Pressable
            key={signal.id}
            style={({ pressed }) => [
              styles.entityCard,
              { width: cardWidth },
              pressed && styles.cardPressed,
            ]}>
            <View style={styles.entityHeader}>
              <View>
                <Text style={styles.entityTitle}>{signal.label}</Text>
                <Text style={styles.entitySubtitle}>{signal.note}</Text>
              </View>
              <View style={styles.entityBadge}>
                <Text style={styles.entityBadgeText}>{signal.value}</Text>
              </View>
            </View>
            <View style={styles.entityFooter}>
              <Text style={styles.entityMetaLabel}>Owner</Text>
              <Text style={styles.entityMetaValue}>{signal.owner}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
