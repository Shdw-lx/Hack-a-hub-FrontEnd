import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import { MaterialIcons } from '@expo/vector-icons';

import BackNavigator from '../components/BackNavigator';
import BackgroundPulse from '../components/BackgroundPulse';
import MotionView from '../components/MotionView';
import Loader from '../components/Loader';
import useResponsive from '../components/useResponsive';
import { useAppAlert } from '../components/AppAlertProvider';
import { getUser } from '../../../src/api/users';
import badgeCatalog from '../../../src/constants/badgeCatalog';
import { useAuth } from '../state/AuthContext';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

const fallbackAvatar = require('../../../assets/images/hackahublogo.png');

export default function UserProfileScreen({ onBack, uid }) {
  const { contentStyle } = useResponsive();
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);
  const [githubSkillLoading, setGithubSkillLoading] = useState(false);
  const [githubSkills, setGithubSkills] = useState([]);
  const { showAlert } = useAppAlert();

  useEffect(() => {
    if (!token || !uid) {
      return;
    }
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await getUser(uid, token);
        if (mounted) {
          setProfile(data);
        }
      } catch (error) {
        if (mounted) {
          showAlert('Profile Load Failed', error.message);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [showAlert, token, uid]);

  useEffect(() => {
    const gh = profile?.githubUsername;
    if (!gh || typeof gh !== 'string' || !gh.trim()) {
      setGithubSkills([]);
      setGithubSkillLoading(false);
      return;
    }
    let mounted = true;
    setGithubSkillLoading(true);
    fetchPublicGithubSkills(gh.trim())
      .then((skills) => {
        if (!mounted) return;
        setGithubSkills(Array.isArray(skills) ? skills : []);
      })
      .catch(() => {
        if (!mounted) return;
        setGithubSkills([]);
      })
      .finally(() => {
        if (!mounted) return;
        setGithubSkillLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [profile?.githubUsername]);

  const avatarSource = profile?.photoURL
    ? { uri: profile.photoURL }
    : fallbackAvatar;
  const stack = Array.isArray(profile?.stackConfirmed) ? profile.stackConfirmed : [];
  const badges = Array.isArray(profile?.badges) ? profile.badges : [];
  const hasGithubSkills = githubSkills.length > 0;
  const resolvedSkillRows = useMemo(() => {
    if (hasGithubSkills) {
      return githubSkills.map((skill) => ({
        key: skill.lang,
        label: skill.lang,
        width: `${Math.max(6, Math.round(Number(skill.pct ?? 0)))}%`,
      }));
    }
    return stack.map((skill) => ({ key: skill, label: `#${skill}`, width: '70%' }));
  }, [githubSkills, hasGithubSkills, stack]);
  const resolvedBadges = badges
    .map((key) => {
      const meta = badgeCatalog.find((badge) => badge.key === key) ?? null;
      return {
        key,
        title: meta?.title ?? key,
        description: meta?.description ?? '',
        iconName: meta?.iconName ?? 'military-tech',
      };
    })
    .sort((a, b) => a.title.localeCompare(b.title));

  return (
    <BackNavigator onBack={onBack} title="Profile" style={styles.container}>
      <BackgroundPulse />
      <ScrollView contentContainerStyle={[styles.content, contentStyle]}>
        {loading ? <Loader /> : null}
        <MotionView delay={40}>
          <View style={styles.card}>
            <View style={styles.avatarRing}>
              <Image source={avatarSource} style={styles.avatarImage} />
            </View>
            <Text style={styles.name}>{profile?.username ?? 'User'}</Text>
            <Text style={styles.tagline}>
              {profile?.bio ?? 'No bio yet.'}
            </Text>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Skill Tracker</Text>
              <View style={styles.skillCard}>
                {githubSkillLoading ? (
                  <Text style={styles.emptyText}>Syncing GitHub…</Text>
                ) : null}
                {resolvedSkillRows.length ? (
                  resolvedSkillRows.map((skill) => (
                    <View key={skill.key} style={styles.skillRow}>
                      <Text style={styles.skillLabel}>{skill.label}</Text>
                      <View style={styles.skillBar}>
                        <View style={[styles.skillFill, { width: skill.width }]} />
                      </View>
                    </View>
                  ))
                ) : (
                  <Text style={styles.emptyText}>No skills yet.</Text>
                )}
              </View>
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Badges</Text>
              <View style={styles.badgeList}>
                {resolvedBadges.length ? (
                  resolvedBadges.map((badge) => (
                    <View key={badge.key} style={styles.badgeCard}>
                      <View style={styles.badgeIconWrap}>
                        <MaterialIcons name={badge.iconName} size={18} color={Colors.panelAccent} />
                      </View>
                      <View style={styles.badgeBody}>
                        <Text style={styles.badgeTitle}>{badge.title}</Text>
                        {badge.description ? (
                          <Text style={styles.badgeDescription}>{badge.description}</Text>
                        ) : null}
                      </View>
                    </View>
                  ))
                ) : (
                  <Text style={styles.emptyText}>No badges yet.</Text>
                )}
              </View>
            </View>
          </View>
        </MotionView>
      </ScrollView>
    </BackNavigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.88)',
    padding: Spacing.lg,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  section: {
    width: '100%',
    gap: Spacing.xs,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  skillCard: {
    width: '100%',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 26, 36, 0.18)',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  skillRow: {
    gap: 6,
  },
  skillLabel: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  skillBar: {
    height: 8,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(5, 10, 14, 0.8)',
  },
  skillFill: {
    height: '100%',
    backgroundColor: Colors.panelAccent,
  },
  badgeList: {
    width: '100%',
    gap: Spacing.sm,
  },
  badgeCard: {
    flexDirection: 'row',
    gap: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.78)',
    padding: Spacing.md,
  },
  badgeIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.25)',
  },
  badgeBody: {
    flex: 1,
    gap: 2,
  },
  badgeTitle: {
    color: Colors.textPrimary,
    fontSize: 13,
    fontFamily: Fonts.display,
  },
  badgeDescription: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 86,
    height: 86,
    borderRadius: 43,
  },
  name: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontFamily: Fonts.body,
    textAlign: 'center',
  },
  tagline: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
    textAlign: 'center',
  },
});

async function fetchPublicGithubSkills(username) {
  const response = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`
  );
  if (!response.ok) {
    throw new Error('GitHub fetch failed');
  }
  const repos = await response.json();
  const list = Array.isArray(repos) ? repos : [];
  const counts = new Map();
  let total = 0;
  for (const repo of list) {
    if (!repo || repo.fork) continue;
    const lang = repo.language;
    if (!lang || typeof lang !== 'string') continue;
    total += 1;
    counts.set(lang, (counts.get(lang) ?? 0) + 1);
  }
  if (!total) return [];
  return Array.from(counts.entries())
    .map(([lang, count]) => ({ lang, pct: (count / total) * 100 }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 8);
}
