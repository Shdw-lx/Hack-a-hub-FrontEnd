import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { styles } from './styles/dashboard.styles';

const metrics = [
  { label: 'Daily Active Devs', value: '14,208', delta: '+4.8%', accent: '#00FFFF' },
  { label: 'New Signups (24h)', value: '1,342', delta: '+2.1%', accent: '#9D00FF' },
  { label: 'Posts / Hour', value: '286', delta: '+9.4%', accent: '#FF00CC' },
  { label: 'AI Success Rate', value: '92.3%', delta: '+1.6%', accent: '#42E2FF' },
];

const alerts = [
  {
    id: 'HX-2049',
    title: 'Flag spike in JS channel',
    detail: '12 reports in 30 min',
    level: 'High',
    time: '8 min ago',
  },
  {
    id: 'HX-2041',
    title: 'Abusive language report',
    detail: 'User: night_stack',
    level: 'Critical',
    time: '19 min ago',
  },
  {
    id: 'HX-2037',
    title: 'Spam link detected',
    detail: 'Post: #8742',
    level: 'Medium',
    time: '44 min ago',
  },
];

const ops = [
  { label: 'Auth Uptime', value: '99.98%', status: 'Stable' },
  { label: 'Firestore Ops', value: '2.4k/s', status: 'Hot' },
  { label: 'Realtime Rooms', value: '312', status: 'Normal' },
  { label: 'AI Latency', value: '460ms', status: 'Degraded' },
];

const initiatives = [
  {
    title: 'Moderation Sweep',
    detail: 'Review flagged content in backlog',
    tag: 'Queue: 18',
    color: '#FF00CC',
  },
  {
    title: 'Community Spotlight',
    detail: 'Promote top helper of the week',
    tag: 'Eligible: 7',
    color: '#9D00FF',
  },
  {
    title: 'AI Model Audit',
    detail: 'Check unresolved QA sessions',
    tag: 'Tickets: 42',
    color: '#00FFFF',
  },
];

const growth = [
  { label: 'Retention (7d)', value: '63%', note: '+3% vs last week' },
  { label: 'Avg. Session', value: '18m 42s', note: '+2m 10s' },
  { label: 'Hackathon RSVPs', value: '1,268', note: '+14% surge' },
];

const aiPulse = [
  { label: 'Helpful Replies', value: '92%' },
  { label: 'Escalations', value: '34' },
  { label: 'Avg. Response', value: '18s' },
];

export default function AdminAnalytics() {
  const router = useRouter();
  const navigate = (route: Href) => router.push(route);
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
        <Text style={styles.heroTitle}>Analytics</Text>
        <Text style={styles.heroSubtitle}>Community Intelligence</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>Realtime Mode</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Operations Overview</Text>
        <Text style={styles.sectionSubtitle}>
          Track live engagement, support health, and moderation flow.
        </Text>
      </View>

      <View style={styles.metricGrid}>
        {metrics.map((metric) => (
          <Pressable
            key={metric.label}
            onPress={() => navigate('/admin_side/analytics')}
            style={({ pressed }) => [
              styles.metricCard,
              { borderColor: metric.accent },
              { width: cardWidth },
              pressed && styles.cardPressed,
            ]}>
            <Text style={styles.metricLabel}>{metric.label}</Text>
            <View style={styles.metricRow}>
              <Text style={styles.metricValue}>{metric.value}</Text>
              <View style={styles.metricDelta}>
                <Text style={styles.metricDeltaText}>{metric.delta}</Text>
              </View>
            </View>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Priority Initiatives</Text>
        <Text style={styles.sectionSubtitle}>Tasks that move the network today.</Text>
      </View>

      <View style={styles.cardGrid}>
        {initiatives.map((item) => (
          <Pressable
            key={item.title}
            onPress={() => navigate('/admin_side/initiatives')}
            style={({ pressed }) => [
              styles.actionCard,
              { width: cardWidth },
              pressed && styles.cardPressed,
            ]}>
            <View style={styles.actionHeader}>
              <View style={[styles.actionDot, { backgroundColor: item.color }]} />
              <Text style={styles.actionTag}>{item.tag}</Text>
            </View>
            <Text style={styles.actionTitle}>{item.title}</Text>
            <Text style={styles.actionDetail}>{item.detail}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Risk Queue</Text>
        <Text style={styles.sectionSubtitle}>
          Reports requiring moderator attention within the hour.
        </Text>
      </View>

      <View style={styles.listCard}>
        {alerts.map((alert) => (
          <Pressable
            key={alert.id}
            onPress={() => navigate('/admin_side/moderation')}
            style={({ pressed }) => [styles.listRow, pressed && styles.rowPressed]}>
            <View style={styles.listMeta}>
              <Text style={styles.listTitle}>{alert.title}</Text>
              <Text style={styles.listDetail}>
                {alert.detail} • {alert.id}
              </Text>
            </View>
            <View style={styles.listStatus}>
              <Text style={styles.listLevel}>{alert.level}</Text>
              <Text style={styles.listTime}>{alert.time}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>System Signals</Text>
        <Text style={styles.sectionSubtitle}>Infrastructure and AI status snapshot.</Text>
      </View>

      <View style={styles.signalGrid}>
        {ops.map((signal) => (
          <Pressable
            key={signal.label}
            onPress={() => navigate('/admin_side/system')}
            style={({ pressed }) => [
              styles.signalCard,
              { width: cardWidth },
              pressed && styles.cardPressed,
            ]}>
            <Text style={styles.signalLabel}>{signal.label}</Text>
            <Text style={styles.signalValue}>{signal.value}</Text>
            <Text style={styles.signalStatus}>{signal.status}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>AI Pulse</Text>
        <Text style={styles.sectionSubtitle}>Quality checks and escalations.</Text>
      </View>

      <View style={styles.aiCard}>
        {aiPulse.map((item) => (
          <Pressable
            key={item.label}
            onPress={() => navigate('/admin_side/ai')}
            style={({ pressed }) => [styles.aiColumn, pressed && styles.cardPressed]}>
            <Text style={styles.aiMetric}>{item.value}</Text>
            <Text style={styles.aiLabel}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Community Growth</Text>
        <Text style={styles.sectionSubtitle}>Retention and engagement momentum.</Text>
      </View>

      <View style={styles.growthCard}>
        {growth.map((item) => (
          <Pressable
            key={item.label}
            onPress={() => navigate('/admin_side/growth')}
            style={({ pressed }) => [styles.growthRow, pressed && styles.rowPressed]}>
            <View>
              <Text style={styles.growthLabel}>{item.label}</Text>
              <Text style={styles.growthNote}>{item.note}</Text>
            </View>
            <Text style={styles.growthValue}>{item.value}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
