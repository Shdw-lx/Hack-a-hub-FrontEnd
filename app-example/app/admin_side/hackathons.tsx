import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { styles } from './styles/admin-list.styles';

const hackathons = [
  { id: 'H-301', name: 'Neon Stack Jam', status: 'Awaiting curation', deadline: '3d', owner: 'Events' },
  { id: 'H-296', name: 'AI Forge Sprint', status: 'Needs verification', deadline: '7d', owner: 'Events' },
  { id: 'H-289', name: 'Open Source Rally', status: 'Approved draft', deadline: '10d', owner: 'Community' },
  { id: 'H-281', name: 'Rust Nightfall', status: 'Pending review', deadline: '14d', owner: 'Partners' },
];

export default function Hackathons() {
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
        <Text style={styles.heroTitle}>Hackathon Queue</Text>
        <Text style={styles.heroSubtitle}>Curation Pipeline</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>Upcoming Events</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Pending Submissions</Text>
        <Text style={styles.sectionSubtitle}>Events awaiting approval.</Text>
      </View>

      <View style={styles.cardGrid}>
        {hackathons.map((event) => (
          <Pressable
            key={event.id}
            style={({ pressed }) => [
              styles.entityCard,
              { width: cardWidth },
              pressed && styles.cardPressed,
            ]}>
            <View style={styles.entityHeader}>
              <View>
                <Text style={styles.entityTitle}>{event.name}</Text>
                <Text style={styles.entitySubtitle}>{event.status}</Text>
              </View>
              <View style={styles.entityBadge}>
                <Text style={styles.entityBadgeText}>{event.owner}</Text>
              </View>
            </View>
            <View style={styles.entityFooter}>
              <Text style={styles.entityMetaLabel}>Deadline</Text>
              <Text style={styles.entityMetaValue}>Closes in {event.deadline}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
