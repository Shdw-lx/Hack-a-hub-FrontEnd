import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { styles } from './styles/admin-list.styles';

const growthSignals = [
  { id: 'G-22', label: 'Retention (7d)', note: 'Up vs last week', value: '63%', owner: 'Engagement' },
  { id: 'G-19', label: 'Avg Session', note: 'Session length', value: '18m 42s', owner: 'Product' },
  { id: 'G-14', label: 'Hackathon RSVPs', note: 'Weekly surge', value: '1,268', owner: 'Events' },
  { id: 'G-09', label: 'New Threads', note: 'Last 24h', value: '842', owner: 'Community' },
];

export default function Growth() {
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
        <Text style={styles.heroTitle}>Community Growth</Text>
        <Text style={styles.heroSubtitle}>Retention Signals</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>Momentum</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Growth Metrics</Text>
        <Text style={styles.sectionSubtitle}>Engagement and retention outcomes.</Text>
      </View>

      <View style={styles.cardGrid}>
        {growthSignals.map((signal) => (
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
