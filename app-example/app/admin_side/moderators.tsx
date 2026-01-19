import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { styles } from './styles/admin-list.styles';

const moderators = [
  { id: 'M-102', name: 'Ayla Chen', handle: 'ayla_mod', focus: 'JS Guild', status: 'On duty' },
  { id: 'M-097', name: 'Samir Noor', handle: 'snoor', focus: 'AI Support', status: 'On duty' },
  { id: 'M-091', name: 'Lena Volt', handle: 'voltline', focus: 'Events', status: 'Reviewing' },
  { id: 'M-084', name: 'Kai Rivera', handle: 'kaiwave', focus: 'Snippets', status: 'On duty' },
];

export default function Moderators() {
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
        <Text style={styles.heroTitle}>Moderators</Text>
        <Text style={styles.heroSubtitle}>Active Admin Roster</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>Live Coverage</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Current Coverage</Text>
        <Text style={styles.sectionSubtitle}>Staff assigned to active queues.</Text>
      </View>

      <View style={styles.cardGrid}>
        {moderators.map((mod) => (
          <Pressable
            key={mod.id}
            style={({ pressed }) => [
              styles.entityCard,
              { width: cardWidth },
              pressed && styles.cardPressed,
            ]}>
            <View style={styles.entityHeader}>
              <View>
                <Text style={styles.entityTitle}>{mod.name}</Text>
                <Text style={styles.entitySubtitle}>@{mod.handle} • {mod.focus}</Text>
              </View>
              <View style={styles.entityBadge}>
                <Text style={styles.entityBadgeText}>{mod.status}</Text>
              </View>
            </View>
            <View style={styles.entityFooter}>
              <Text style={styles.entityMetaLabel}>Moderator ID</Text>
              <Text style={styles.entityMetaValue}>{mod.id}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
