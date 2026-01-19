import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useMemo, useState } from 'react';

import { styles } from './styles/configuration.styles';

type Badge = {
  name: string;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Legendary';
};

export default function Configuration() {
  const [roles, setRoles] = useState(['Mentor', 'Student', 'Junior Dev', 'Freelancer', 'Org Admin']);
  const [stacks, setStacks] = useState(['React', 'Node.js', 'Firebase', 'TypeScript', 'Kotlin']);
  const [badges, setBadges] = useState<Badge[]>([
    { name: 'Helper', tier: 'Silver' },
    { name: 'Bug Hunter', tier: 'Gold' },
    { name: 'Mentor Elite', tier: 'Legendary' },
  ]);

  const [newRole, setNewRole] = useState('');
  const [newStack, setNewStack] = useState('');
  const [newBadgeName, setNewBadgeName] = useState('');
  const [newBadgeTier, setNewBadgeTier] = useState<Badge['tier']>('Bronze');

  const roleList = useMemo(() => roles.slice().sort(), [roles]);
  const stackList = useMemo(() => stacks.slice().sort(), [stacks]);
  const badgeList = useMemo(() => badges.slice().sort((a, b) => a.name.localeCompare(b.name)), [badges]);

  const addRole = () => {
    const value = newRole.trim();
    if (!value || roles.includes(value)) return;
    setRoles((prev) => [...prev, value]);
    setNewRole('');
  };

  const addStack = () => {
    const value = newStack.trim();
    if (!value || stacks.includes(value)) return;
    setStacks((prev) => [...prev, value]);
    setNewStack('');
  };

  const addBadge = () => {
    const value = newBadgeName.trim();
    if (!value || badges.some((badge) => badge.name === value)) return;
    setBadges((prev) => [...prev, { name: value, tier: newBadgeTier }]);
    setNewBadgeName('');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.heroGlow} />
        <View style={styles.heroGrid} />
        <Text style={styles.heroTitle}>Configuration</Text>
        <Text style={styles.heroSubtitle}>Roles • Badges • Stacks</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>Admin Controls</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Roles</Text>
        <Text style={styles.sectionSubtitle}>Define access tiers for community members.</Text>
      </View>

      <View style={styles.formRow}>
        <TextInput
          value={newRole}
          onChangeText={setNewRole}
          placeholder="Add new role"
          placeholderTextColor="#6A7077"
          style={styles.input}
        />
        <Pressable onPress={addRole} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Add</Text>
        </Pressable>
      </View>

      <View style={styles.cardGrid}>
        {roleList.map((role) => (
          <View key={role} style={styles.entityCard}>
            <Text style={styles.entityTitle}>{role}</Text>
            <Pressable
              onPress={() => setRoles((prev) => prev.filter((item) => item !== role))}
              style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Remove</Text>
            </Pressable>
          </View>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Badges</Text>
        <Text style={styles.sectionSubtitle}>Create reward badges for community actions.</Text>
      </View>

      <View style={styles.formRow}>
        <TextInput
          value={newBadgeName}
          onChangeText={setNewBadgeName}
          placeholder="Badge name"
          placeholderTextColor="#6A7077"
          style={styles.input}
        />
        <View style={styles.tierRow}>
          {(['Bronze', 'Silver', 'Gold', 'Legendary'] as const).map((tier) => (
            <Pressable
              key={tier}
              onPress={() => setNewBadgeTier(tier)}
              style={[styles.tierChip, newBadgeTier === tier && styles.tierChipActive]}>
              <Text
                style={newBadgeTier === tier ? styles.tierChipTextActive : styles.tierChipText}>
                {tier}
              </Text>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={addBadge} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Add</Text>
        </Pressable>
      </View>

      <View style={styles.cardGrid}>
        {badgeList.map((badge) => (
          <View key={badge.name} style={styles.entityCard}>
            <View>
              <Text style={styles.entityTitle}>{badge.name}</Text>
              <Text style={styles.entitySubtitle}>{badge.tier} tier</Text>
            </View>
            <Pressable
              onPress={() =>
                setBadges((prev) => prev.filter((item) => item.name !== badge.name))
              }
              style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Remove</Text>
            </Pressable>
          </View>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Stacks</Text>
        <Text style={styles.sectionSubtitle}>Maintain a curated list of stack tags.</Text>
      </View>

      <View style={styles.formRow}>
        <TextInput
          value={newStack}
          onChangeText={setNewStack}
          placeholder="Add stack tag"
          placeholderTextColor="#6A7077"
          style={styles.input}
        />
        <Pressable onPress={addStack} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Add</Text>
        </Pressable>
      </View>

      <View style={styles.cardGrid}>
        {stackList.map((stack) => (
          <View key={stack} style={styles.entityCard}>
            <Text style={styles.entityTitle}>{stack}</Text>
            <Pressable
              onPress={() => setStacks((prev) => prev.filter((item) => item !== stack))}
              style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Remove</Text>
            </Pressable>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
