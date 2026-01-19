import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { styles } from './styles/admin-list.styles';

const verifications = [
  { id: 'V-412', handle: 'cipher_ly', reason: 'Mentor badge', status: 'Pending', age: '14m' },
  { id: 'V-409', handle: 'devbox', reason: 'Org admin request', status: 'Review', age: '28m' },
  { id: 'V-403', handle: 'voidtrace', reason: 'Partner org', status: 'Pending', age: '1h' },
  { id: 'V-398', handle: 'stackhero', reason: 'Event host', status: 'Escalated', age: '2h' },
];

export default function Verifications() {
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
        <Text style={styles.heroTitle}>Verifications</Text>
        <Text style={styles.heroSubtitle}>Member Review Queue</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>Manual Review</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Pending Requests</Text>
        <Text style={styles.sectionSubtitle}>Profiles awaiting approval.</Text>
      </View>

      <View style={styles.cardGrid}>
        {verifications.map((item) => (
          <Pressable
            key={item.id}
            style={({ pressed }) => [
              styles.entityCard,
              { width: cardWidth },
              pressed && styles.cardPressed,
            ]}>
            <View style={styles.entityHeader}>
              <View>
                <Text style={styles.entityTitle}>@{item.handle}</Text>
                <Text style={styles.entitySubtitle}>{item.reason}</Text>
              </View>
              <View style={styles.entityBadge}>
                <Text style={styles.entityBadgeText}>{item.status}</Text>
              </View>
            </View>
            <View style={styles.entityFooter}>
              <Text style={styles.entityMetaLabel}>Age</Text>
              <Text style={styles.entityMetaValue}>{item.age}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
