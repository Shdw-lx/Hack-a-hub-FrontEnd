import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';

import { styles } from './styles/usermanagement.styles';

type UserStatus = 'active' | 'deactivated' | 'shadow_ban' | 'suspended';

type UserRecord = {
  id: string;
  username: string;
  email: string;
  role: string;
  status: UserStatus;
  stack: string[];
  reports: number;
  trustScore: number;
  joined: string;
  lastActive: string;
};

const initialUsers: UserRecord[] = [
  {
    id: 'U-1049',
    username: 'neo_stack',
    email: 'neo@stack.dev',
    role: 'Mentor',
    status: 'shadow_ban',
    stack: ['TypeScript', 'React', 'Firebase'],
    reports: 4,
    trustScore: 61,
    joined: '2024-02-10',
    lastActive: '3m ago',
  },
  {
    id: 'U-1041',
    username: 'cypher_ly',
    email: 'cypher@hub.dev',
    role: 'Student',
    status: 'active',
    stack: ['Python', 'Django', 'Postgres'],
    reports: 0,
    trustScore: 92,
    joined: '2023-11-08',
    lastActive: '12m ago',
  },
  {
    id: 'U-1036',
    username: 'byte_echo',
    email: 'byte@echo.dev',
    role: 'Freelancer',
    status: 'suspended',
    stack: ['Node.js', 'Express', 'MongoDB'],
    reports: 9,
    trustScore: 34,
    joined: '2022-09-18',
    lastActive: '2d ago',
  },
  {
    id: 'U-1027',
    username: 'flux_dev',
    email: 'flux@dev.net',
    role: 'Junior Dev',
    status: 'deactivated',
    stack: ['Kotlin', 'Android', 'Compose'],
    reports: 1,
    trustScore: 58,
    joined: '2024-05-29',
    lastActive: '6d ago',
  },
  {
    id: 'U-1013',
    username: 'nullbyte',
    email: 'null@byte.dev',
    role: 'Org Admin',
    status: 'active',
    stack: ['Go', 'gRPC', 'Kubernetes'],
    reports: 0,
    trustScore: 97,
    joined: '2021-06-01',
    lastActive: '4m ago',
  },
  {
    id: 'U-1008',
    username: 'night_stack',
    email: 'night@stack.dev',
    role: 'Student',
    status: 'shadow_ban',
    stack: ['C++', 'Unreal', 'CMake'],
    reports: 6,
    trustScore: 45,
    joined: '2023-04-14',
    lastActive: '40m ago',
  },
];

const statusFilters: Array<UserStatus | 'all'> = ['all', 'active', 'shadow_ban', 'suspended', 'deactivated'];

const statusMeta: Record<UserStatus, { label: string; color: string }> = {
  active: { label: 'Active', color: '#00FFFF' },
  shadow_ban: { label: 'Shadow Ban', color: '#FF00CC' },
  suspended: { label: 'Suspended', color: '#FF5C5C' },
  deactivated: { label: 'Deactivated', color: '#7B7F86' },
};

export default function UserManagement() {
  const { width } = useWindowDimensions();
  const [users, setUsers] = useState(initialUsers);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<UserStatus | 'all'>('all');
  const [query, setQuery] = useState('');

  const gridGap = 12;
  const horizontalPadding = 20;
  const isTwoColumn = width >= 420;
  const availableWidth = Math.max(width - horizontalPadding * 2, 0);
  const cardWidth = isTwoColumn ? (availableWidth - gridGap) / 2 : availableWidth;

  const selectedUser = users.find((user) => user.id === selectedId) ?? null;

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return users.filter((user) => {
      const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        user.username.toLowerCase().includes(normalizedQuery) ||
        user.email.toLowerCase().includes(normalizedQuery) ||
        user.id.toLowerCase().includes(normalizedQuery);
      return matchesStatus && matchesQuery;
    });
  }, [query, statusFilter, users]);

  const updateStatus = (id: string, status: UserStatus) => {
    setUsers((prev) => prev.map((user) => (user.id === id ? { ...user, status } : user)));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      <View style={styles.hero}>
        <View style={styles.heroGlow} />
        <View style={styles.heroGrid} />
        <Text style={styles.heroTitle}>User Management</Text>
        <Text style={styles.heroSubtitle}>Trust & Access Console</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>Live Directory</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Control Center</Text>
        <Text style={styles.sectionSubtitle}>Search, filter, and update account state.</Text>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search username, email, or ID"
          placeholderTextColor="#6A7077"
          style={styles.searchInput}
        />
      </View>

      <View style={styles.filterRow}>
        {statusFilters.map((filter) => (
          <Pressable
            key={filter}
            onPress={() => setStatusFilter(filter)}
            style={({ pressed }) => [
              styles.filterChip,
              statusFilter === filter && styles.filterChipActive,
              pressed && styles.filterChipPressed,
            ]}>
            <Text
              style={
                statusFilter === filter
                  ? styles.filterChipTextActive
                  : styles.filterChipText
              }>
              {filter === 'all' ? 'All' : statusMeta[filter].label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.metricGrid}>
        {filteredUsers.map((user) => (
          <Pressable
            key={user.id}
            onPress={() => setSelectedId(user.id)}
            style={({ pressed }) => [
              styles.userCard,
              { width: cardWidth },
              pressed && styles.cardPressed,
            ]}>
            <View style={styles.userHeader}>
              <View>
                <Text style={styles.userHandle}>@{user.username}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { borderColor: statusMeta[user.status].color },
                ]}>
                <Text style={[styles.statusBadgeText, { color: statusMeta[user.status].color }]}>
                  {statusMeta[user.status].label}
                </Text>
              </View>
            </View>
            <View style={styles.userMetaRow}>
              <Text style={styles.userMetaLabel}>{user.role}</Text>
              <Text style={styles.userMetaLabel}>Reports: {user.reports}</Text>
            </View>
            <View style={styles.userMetaRow}>
              <Text style={styles.userMetaValue}>Trust {user.trustScore}%</Text>
              <Text style={styles.userMetaValue}>Active {user.lastActive}</Text>
            </View>
            <View style={styles.stackRow}>
              {user.stack.map((tech) => (
                <View key={tech} style={styles.stackChip}>
                  <Text style={styles.stackChipText}>{tech}</Text>
                </View>
              ))}
            </View>
          </Pressable>
        ))}
      </View>

      <Modal visible={selectedUser !== null} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {selectedUser && (
              <>
                <View style={styles.modalHeader}>
                  <View>
                    <Text style={styles.modalTitle}>@{selectedUser.username}</Text>
                    <Text style={styles.modalSubtitle}>{selectedUser.email}</Text>
                  </View>
                  <Pressable onPress={() => setSelectedId(null)} style={styles.modalClose}>
                    <Text style={styles.modalCloseText}>Close</Text>
                  </Pressable>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Account Status</Text>
                  <View style={styles.modalStatusRow}>
                    {(Object.keys(statusMeta) as UserStatus[]).map((status) => (
                      <Pressable
                        key={status}
                        onPress={() => updateStatus(selectedUser.id, status)}
                        style={({ pressed }) => [
                          styles.statusAction,
                          selectedUser.status === status && styles.statusActionActive,
                          { borderColor: statusMeta[status].color },
                          pressed && styles.statusActionPressed,
                        ]}>
                        <Text
                          style={[
                            styles.statusActionText,
                            { color: statusMeta[status].color },
                          ]}>
                          {statusMeta[status].label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Profile Snapshot</Text>
                  <View style={styles.modalStatRow}>
                    <Text style={styles.modalStatLabel}>Role</Text>
                    <Text style={styles.modalStatValue}>{selectedUser.role}</Text>
                  </View>
                  <View style={styles.modalStatRow}>
                    <Text style={styles.modalStatLabel}>Trust Score</Text>
                    <Text style={styles.modalStatValue}>{selectedUser.trustScore}%</Text>
                  </View>
                  <View style={styles.modalStatRow}>
                    <Text style={styles.modalStatLabel}>Reports</Text>
                    <Text style={styles.modalStatValue}>{selectedUser.reports}</Text>
                  </View>
                  <View style={styles.modalStatRow}>
                    <Text style={styles.modalStatLabel}>Joined</Text>
                    <Text style={styles.modalStatValue}>{selectedUser.joined}</Text>
                  </View>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Recent Activity</Text>
                  <View style={styles.activityRow}>
                    <Text style={styles.activityLabel}>Last Active</Text>
                    <Text style={styles.activityValue}>{selectedUser.lastActive}</Text>
                  </View>
                  <View style={styles.activityRow}>
                    <Text style={styles.activityLabel}>Stack</Text>
                    <Text style={styles.activityValue}>{selectedUser.stack.join(', ')}</Text>
                  </View>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
