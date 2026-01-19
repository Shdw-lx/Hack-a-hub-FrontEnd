import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { styles } from './styles/admin-list.styles';

const reports = [
  { id: 'R-4401', title: 'Harassment report', source: 'JS Guild', status: 'Critical', age: '6m' },
  { id: 'R-4392', title: 'Spam link injection', source: 'General Feed', status: 'High', age: '18m' },
  { id: 'R-4386', title: 'Plagiarism claim', source: 'Snippets', status: 'Medium', age: '33m' },
  { id: 'R-4378', title: 'Impersonation report', source: 'Profiles', status: 'High', age: '48m' },
];

export default function Reports() {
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
        <Text style={styles.heroTitle}>Reports Queue</Text>
        <Text style={styles.heroSubtitle}>Risk Triage</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>Immediate Action</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Open Reports</Text>
        <Text style={styles.sectionSubtitle}>Items waiting for review.</Text>
      </View>

      <View style={styles.cardGrid}>
        {reports.map((report) => (
          <Pressable
            key={report.id}
            style={({ pressed }) => [
              styles.entityCard,
              { width: cardWidth },
              pressed && styles.cardPressed,
            ]}>
            <View style={styles.entityHeader}>
              <View>
                <Text style={styles.entityTitle}>{report.title}</Text>
                <Text style={styles.entitySubtitle}>Source: {report.source}</Text>
              </View>
              <View style={styles.entityBadge}>
                <Text style={styles.entityBadgeText}>{report.status}</Text>
              </View>
            </View>
            <View style={styles.entityFooter}>
              <Text style={styles.entityMetaLabel}>Age</Text>
              <Text style={styles.entityMetaValue}>{report.age}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
