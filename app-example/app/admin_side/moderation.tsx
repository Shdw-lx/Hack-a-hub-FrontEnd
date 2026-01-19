import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { styles } from './styles/admin-list.styles';

const moderationCases = [
  { id: 'M-552', title: 'Harassment report', source: 'JS Guild', severity: 'Critical', age: '6m' },
  { id: 'M-547', title: 'Spam link injection', source: 'General Feed', severity: 'High', age: '18m' },
  { id: 'M-541', title: 'Impersonation report', source: 'Profiles', severity: 'High', age: '42m' },
  { id: 'M-536', title: 'Off-topic spam', source: 'Announcements', severity: 'Medium', age: '1h' },
];

export default function Moderation() {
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
        <Text style={styles.heroTitle}>Moderation</Text>
        <Text style={styles.heroSubtitle}>Case Management</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>Priority Queue</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Open Cases</Text>
        <Text style={styles.sectionSubtitle}>Reports awaiting moderator action.</Text>
      </View>

      <View style={styles.cardGrid}>
        {moderationCases.map((item) => (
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
                <Text style={styles.entitySubtitle}>Source: {item.source}</Text>
              </View>
              <View style={styles.entityBadge}>
                <Text style={styles.entityBadgeText}>{item.severity}</Text>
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
