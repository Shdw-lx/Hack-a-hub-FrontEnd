import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useEffect, useState } from 'react';

import BackNavigator from '../components/BackNavigator';
import BackgroundPulse from '../components/BackgroundPulse';
import MotionView from '../components/MotionView';
import Loader from '../components/Loader';
import useResponsive from '../components/useResponsive';
import { useAppAlert } from '../components/AppAlertProvider';
import { getUser } from '../../../src/api/users';
import { useAuth } from '../state/AuthContext';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

const fallbackAvatar = require('../../../assets/images/hackahublogo.png');

export default function UserProfileScreen({ onBack, uid }) {
  const { contentStyle } = useResponsive();
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);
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
  }, [token, uid]);

  const avatarSource = profile?.photoURL
    ? { uri: profile.photoURL }
    : fallbackAvatar;
  const stack = Array.isArray(profile?.stackConfirmed) ? profile.stackConfirmed : [];
  const badges = Array.isArray(profile?.badges) ? profile.badges : [];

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
              <Text style={styles.sectionTitle}>Stack</Text>
              <View style={styles.pillRow}>
                {stack.length ? (
                  stack.map((item) => (
                    <View key={item} style={styles.pill}>
                      <Text style={styles.pillText}>#{item}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.emptyText}>No stack tags yet.</Text>
                )}
              </View>
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Badges</Text>
              <View style={styles.pillRow}>
                {badges.length ? (
                  badges.map((badge) => (
                    <View key={badge} style={styles.pillMuted}>
                      <Text style={styles.pillText}>{badge}</Text>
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
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  pill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.panelAccent,
    backgroundColor: Colors.surfaceGlow,
  },
  pillMuted: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 26, 36, 0.4)',
  },
  pillText: {
    color: Colors.secondary,
    fontSize: 11,
    fontFamily: Fonts.display,
  },
  emptyText: {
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
