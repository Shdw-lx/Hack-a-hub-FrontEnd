import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { styles } from './styles/admin-list.styles';

const signals = [
  { id: 'A-18', label: 'Policy Updates', note: 'Awaiting publish', value: '3', owner: 'Policy' },
  { id: 'A-12', label: 'Appeals Pending', note: 'Needs review', value: '7', owner: 'Trust Ops' },
  { id: 'A-09', label: 'Shadow Bans', note: 'Active today', value: '21', owner: 'Moderation' },
  { id: 'A-04', label: 'AI Escalations', note: 'Manual review', value: '14', owner: 'Support' },
];

export default function AuditSignals() {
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
        <Text style={styles.heroTitle}>Audit Signals</Text>
        <Text style={styles.heroSubtitle}>Governance Pulse</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>Oversight</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Open Signals</Text>
        <Text style={styles.sectionSubtitle}>Governance tasks in progress.</Text>
      </View>

      <View style={styles.cardGrid}>
        {signals.map((signal) => (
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
