import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { styles } from './styles/analytics.styles';

type AdminMetric = {
  label: string;
  value: string;
  delta: string;
  accent: string;
  route: Href;
};

const adminMetrics: AdminMetric[] = [
  {
    label: 'Active Moderators',
    value: '18',
    delta: '+2',
    accent: '#00FFFF',
    route: '/admin_side/moderators',
  },
  {
    label: 'Reports in Queue',
    value: '46',
    delta: '-12%',
    accent: '#FF00CC',
    route: '/admin_side/reports',
  },
  {
    label: 'Verifications',
    value: '128',
    delta: '+6%',
    accent: '#9D00FF',
    route: '/admin_side/verifications',
  },
  {
    label: 'Hackathon Submits',
    value: '24',
    delta: '+4',
    accent: '#42E2FF',
    route: '/admin_side/hackathons',
  },
];

const priorityInitiatives = [
  {
    title: 'Moderation Sweep',
    detail: 'Resolve high-risk reports flagged today',
    tag: 'Queue: 12',
    owner: 'Trust Ops',
    color: '#FF00CC',
  },
  {
    title: 'Community Health Review',
    detail: 'Audit top channels for guideline drift',
    tag: 'Channels: 6',
    owner: 'Policy',
    color: '#9D00FF',
  },
  {
    title: 'AI Escalation Audit',
    detail: 'Validate unresolved AI support tickets',
    tag: 'Cases: 32',
    owner: 'Support',
    color: '#00FFFF',
  },
];

const riskQueue = [
  {
    id: 'RQ-2201',
    title: 'Harassment report',
    source: 'JS Guild',
    severity: 'Critical',
    age: '6m',
  },
  {
    id: 'RQ-2196',
    title: 'Spam link injection',
    source: 'General Feed',
    severity: 'High',
    age: '18m',
  },
  {
    id: 'RQ-2192',
    title: 'Plagiarism claim',
    source: 'Snippets',
    severity: 'Medium',
    age: '33m',
  },
];

const hackathonPipeline = [
  {
    title: 'Neon Stack Jam',
    status: 'Awaiting curation',
    deadline: 'Closes in 3d',
    owner: 'Events',
  },
  {
    title: 'AI Forge Sprint',
    status: 'Needs verification',
    deadline: 'Closes in 7d',
    owner: 'Events',
  },
  {
    title: 'Open Source Rally',
    status: 'Approved draft',
    deadline: 'Closes in 10d',
    owner: 'Community',
  },
];

const verificationQueue = [
  { id: 'V-412', handle: 'cipher_ly', reason: 'Mentor badge', age: '14m' },
  { id: 'V-409', handle: 'devbox', reason: 'Org admin request', age: '28m' },
  { id: 'V-403', handle: 'voidtrace', reason: 'Partner org', age: '1h' },
];

const auditSignals = [
  { label: 'Policy Updates', value: '3', note: 'Awaiting publish' },
  { label: 'Appeals Pending', value: '7', note: 'Needs review' },
  { label: 'Shadow Bans', value: '21', note: 'Active today' },
];

export default function AdminDashboard() {
  const router = useRouter();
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
        <Text style={styles.heroTitle}>Admin Dashboard</Text>
        <Text style={styles.heroSubtitle}>Operations Intelligence</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>Live Signals</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Admin Metrics</Text>
        <Text style={styles.sectionSubtitle}>Operational load and trust posture.</Text>
      </View>

      <View style={styles.metricGrid}>
        {adminMetrics.map((metric) => (
          <Pressable
            key={metric.label}
            onPress={() => router.push(metric.route)}
            style={({ pressed }) => [
              styles.metricCard,
              { borderColor: metric.accent, width: cardWidth },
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
        <Text style={styles.sectionSubtitle}>Admin actions that need focus today.</Text>
      </View>

      <View style={styles.initiativeGrid}>
        {priorityInitiatives.map((item) => (
          <Pressable
            key={item.title}
            onPress={() => router.push('/admin_side/initiatives')}
            style={({ pressed }) => [
              styles.initiativeCard,
              { width: cardWidth },
              pressed && styles.cardPressed,
            ]}>
            <View style={styles.initiativeHeader}>
              <View style={[styles.initiativeDot, { backgroundColor: item.color }]} />
              <Text style={styles.initiativeTag}>{item.tag}</Text>
            </View>
            <Text style={styles.initiativeTitle}>{item.title}</Text>
            <Text style={styles.initiativeDetail}>{item.detail}</Text>
            <Text style={styles.initiativeOwner}>Owner: {item.owner}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Risk Queue</Text>
        <Text style={styles.sectionSubtitle}>Reports requiring immediate action.</Text>
      </View>

      <View style={styles.listCard}>
        {riskQueue.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => router.push('/admin_side/riskqueue')}
            style={({ pressed }) => [styles.listRow, pressed && styles.rowPressed]}>
            <View>
              <Text style={styles.listTitle}>{item.title}</Text>
              <Text style={styles.listSub}>Source: {item.source}</Text>
            </View>
            <View style={styles.listStatus}>
              <Text style={styles.listLevel}>{item.severity}</Text>
              <Text style={styles.listTime}>{item.age}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Hackathon Curation</Text>
        <Text style={styles.sectionSubtitle}>Upcoming events awaiting admin approval.</Text>
      </View>

      <View style={styles.pipelineCard}>
        {hackathonPipeline.map((item) => (
          <Pressable
            key={item.title}
            onPress={() => router.push('/admin_side/hackathons')}
            style={({ pressed }) => [styles.pipelineRow, pressed && styles.rowPressed]}>
            <View>
              <Text style={styles.pipelineTitle}>{item.title}</Text>
              <Text style={styles.pipelineMeta}>{item.status}</Text>
            </View>
            <View style={styles.pipelineStatus}>
              <Text style={styles.pipelineOwner}>{item.owner}</Text>
              <Text style={styles.pipelineDeadline}>{item.deadline}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Member Verification</Text>
        <Text style={styles.sectionSubtitle}>Profiles waiting for manual review.</Text>
      </View>

      <View style={styles.verificationCard}>
        {verificationQueue.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => router.push('/admin_side/verifications')}
            style={({ pressed }) => [styles.verificationRow, pressed && styles.rowPressed]}>
            <View>
              <Text style={styles.verificationHandle}>@{item.handle}</Text>
              <Text style={styles.verificationReason}>{item.reason}</Text>
            </View>
            <Text style={styles.verificationAge}>{item.age}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Audit Signals</Text>
        <Text style={styles.sectionSubtitle}>Governance tasks in progress.</Text>
      </View>

      <View style={styles.signalGrid}>
        {auditSignals.map((signal) => (
          <Pressable
            key={signal.label}
            onPress={() => router.push('/admin_side/auditsignals')}
            style={({ pressed }) => [
              styles.signalCard,
              { width: cardWidth },
              pressed && styles.cardPressed,
            ]}>
            <Text style={styles.signalLabel}>{signal.label}</Text>
            <Text style={styles.signalValue}>{signal.value}</Text>
            <Text style={styles.signalNote}>{signal.note}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable style={styles.primaryAction}>
        <Text style={styles.primaryActionText}>Open Admin Queue</Text>
      </Pressable>
    </ScrollView>
  );
}
