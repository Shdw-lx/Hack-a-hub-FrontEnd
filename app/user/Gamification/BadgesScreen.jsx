import { Animated, AppState, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import BackgroundPulse from '../components/BackgroundPulse';
import BackNavigator from '../components/BackNavigator';
import MotionView from '../components/MotionView';
import useResponsive from '../components/useResponsive';
import Loader from '../components/Loader';
import badgeCatalog from '../../../src/constants/badgeCatalog';
import { getMyBadges } from '../../../src/api/badges';
import { bootstrapMe } from '../../../src/api/users';
import { sendPushToUser } from '../../../src/api/push';
import { useAppAlert } from '../components/AppAlertProvider';
import { useAuth } from '../state/AuthContext';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function BadgesScreen({ onBack }) {
  const { contentStyle } = useResponsive();
  const { token, profile, user } = useAuth();
  const { showAlert } = useAppAlert();
  const [loading, setLoading] = useState(false);
  const [badges, setBadges] = useState(() =>
    Array.isArray(profile?.badges) ? profile.badges : []
  );
  const [stats, setStats] = useState(profile?.stats ?? {});
  const [xp, setXp] = useState(profile?.xp ?? 0);
  const prevBadgeCount = useRef(0);
  const toastAnim = useRef(new Animated.Value(0)).current;
  const [toastText, setToastText] = useState('');
  const appStateRef = useRef(AppState.currentState);

  const normalizedStats = useMemo(() => {
    const base = Array.isArray(stats)
      ? stats.reduce((acc, item) => {
          if (item?.label) {
            acc[item.label] = item.value ?? 0;
          }
          return acc;
        }, {})
      : stats ?? {};
    const bioLength = profile?.bio ? profile.bio.trim().length : 0;
    const profileComplete =
      profile?.photoURL && bioLength >= 20 && profile?.githubUsername ? 1 : 0;
    return {
      ...base,
      bioLength,
      profileComplete,
    };
  }, [stats, profile]);

  useEffect(() => {
    if (profile) {
      setBadges(Array.isArray(profile.badges) ? profile.badges : []);
      setStats(profile.stats ?? {});
      setXp(Number(profile.xp ?? 0));
    }
  }, [profile]);

  const fetchBadges = useCallback(async () => {
    if (!token) {
      return;
    }
    setLoading(true);
    try {
      const data = await getMyBadges(token);
      const payload = data?.data ?? data ?? {};
      const nextBadges = payload.badges ?? [];
      const nextStats = payload.stats ?? stats;
      const nextXp = payload.xp ?? payload.experience ?? xp;
      setBadges(Array.isArray(nextBadges) ? nextBadges : []);
      setStats(nextStats ?? {});
      setXp(Number(nextXp ?? 0));
    } catch (error) {
      if (error?.message?.includes('Utilisateur non trouvé')) {
        try {
          await bootstrapMe(token);
          const retry = await getMyBadges(token);
          const payload = retry?.data ?? retry ?? {};
          const nextBadges = payload.badges ?? [];
          const nextStats = payload.stats ?? stats;
          const nextXp = payload.xp ?? payload.experience ?? xp;
          setBadges(Array.isArray(nextBadges) ? nextBadges : []);
          setStats(nextStats ?? {});
          setXp(Number(nextXp ?? 0));
          return;
        } catch (bootstrapError) {
          showAlert('Badges Load Failed', bootstrapError.message);
          return;
        }
      }
      showAlert('Badges Load Failed', error.message);
    } finally {
      setLoading(false);
    }
  }, [token, stats, xp]);

  useEffect(() => {
    fetchBadges();
  }, [fetchBadges]);

  useFocusEffect(
    useCallback(() => {
      fetchBadges();
    }, [fetchBadges])
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      appStateRef.current = nextState;
    });
    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (badges.length > prevBadgeCount.current && prevBadgeCount.current > 0) {
      const newest = badges[badges.length - 1];
      const meta = badgeCatalog.find((badge) => badge.key === newest);
      setToastText(meta?.title ? `${meta.title} unlocked` : 'New badge unlocked');
      showAlert('Badge Unlocked', meta?.title ?? 'New badge unlocked', { type: 'success' });
      if (appStateRef.current !== 'active' && token && user?.uid) {
        sendPushToUser(token, {
          toUid: user.uid,
          title: 'Badge unlocked',
          body: meta?.title ? `${meta.title} unlocked` : 'New badge unlocked',
          data: { type: 'badge', badgeKey: newest },
        }).catch(() => {});
      }
      Animated.timing(toastAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        setTimeout(() => {
          Animated.timing(toastAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }).start();
        }, 2000);
      });
    }
    prevBadgeCount.current = badges.length;
  }, [badges.length]);

  return (
    <BackNavigator onBack={onBack} title="Badges" style={styles.container}>
      <BackgroundPulse />
      <ScrollView contentContainerStyle={[styles.content, contentStyle]}>
        {toastText ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.toast,
              {
                opacity: toastAnim,
                transform: [
                  {
                    translateY: toastAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-12, 0],
                    }),
                  },
                ],
              },
            ]}>
            <Text style={styles.toastText}>{toastText}</Text>
          </Animated.View>
        ) : null}
        <MotionView delay={40}>
          <View style={styles.header}>
            <Text style={styles.title}>XP</Text>
            <Text style={styles.xpValue}>{xp}</Text>
          </View>
        </MotionView>
        {loading ? <Loader /> : null}
        <View style={styles.grid}>
          {badgeCatalog.map((badge, index) => {
            const unlocked = badges.includes(badge.key);
            const currentValue = Number(normalizedStats?.[badge.statKey] ?? 0);
            const progress = Math.min(1, currentValue / badge.threshold);
            const statLabel = getStatLabel(badge.statKey);
            return (
              <MotionView key={badge.key} delay={80 + index * 60}>
                <View
                  style={[
                    styles.card,
                    unlocked ? styles.cardUnlocked : styles.cardLocked,
                  ]}>
                  <View style={styles.cardTop}>
                    <View
                      style={[
                        styles.iconWrap,
                        unlocked ? styles.iconWrapUnlocked : styles.iconWrapLocked,
                      ]}>
                      <MaterialIcons
                        name={badge.iconName}
                        size={18}
                        color={unlocked ? Colors.secondary : Colors.textSecondary}
                      />
                    </View>
                    <View style={styles.cardText}>
                      <Text style={styles.cardTitle}>{badge.title}</Text>
                      <Text style={styles.cardDescription}>{badge.description}</Text>
                    </View>
                  </View>
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
                  </View>
                  <Text style={styles.progressLabel}>
                    {currentValue}/{badge.threshold} {statLabel}
                  </Text>
                </View>
              </MotionView>
            );
          })}
        </View>
      </ScrollView>
    </BackNavigator>
  );
}

function getStatLabel(statKey) {
  switch (statKey) {
    case 'messagesCount':
      return 'messages';
    case 'commentsCount':
      return 'comments';
    case 'postsCount':
      return 'posts';
    case 'likesReceivedCount':
      return 'likes';
    case 'bioLength':
      return 'bio';
    case 'profileComplete':
      return 'profile';
    default:
      return statKey;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  toast: {
    alignSelf: 'center',
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 26, 36, 0.9)',
  },
  toastText: {
    color: Colors.secondary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: Fonts.display,
  },
  header: {
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 18, 26, 0.9)',
    padding: Spacing.lg,
    alignItems: 'center',
    gap: 6,
  },
  title: {
    color: Colors.textSecondary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: Fonts.display,
  },
  xpValue: {
    color: Colors.secondary,
    fontSize: 28,
    fontFamily: Fonts.title,
    textShadowColor: Colors.panelAccent,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  grid: {
    gap: Spacing.sm,
  },
  card: {
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  cardUnlocked: {
    backgroundColor: 'rgba(12, 22, 32, 0.92)',
  },
  cardLocked: {
    backgroundColor: 'rgba(12, 22, 32, 0.6)',
    opacity: 0.55,
  },
  cardTop: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  iconWrapUnlocked: {
    borderColor: Colors.secondary,
    backgroundColor: 'rgba(90, 220, 255, 0.18)',
  },
  iconWrapLocked: {
    borderColor: Colors.border,
    backgroundColor: 'rgba(10, 26, 36, 0.4)',
  },
  cardText: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.body,
  },
  cardDescription: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  progressBar: {
    height: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(90, 220, 255, 0.1)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: Colors.secondary,
  },
  progressLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontFamily: Fonts.display,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
});
