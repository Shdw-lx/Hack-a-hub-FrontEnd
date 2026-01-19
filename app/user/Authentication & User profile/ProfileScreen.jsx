import {
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import NeonButton from '../components/NeonButton';
import MotionView from '../components/MotionView';
import BackgroundPulse from '../components/BackgroundPulse';
import useResponsive from '../components/useResponsive';
import Loader from '../components/Loader';
import ScreenTour from '../components/ScreenTour';
import { useAuth } from '../state/AuthContext';
import badgeCatalog from '../../../src/constants/badgeCatalog';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function ProfileScreen({
  onEditProfile,
  onLogout,
  onViewBadges,
  profile: profileProp,
}) {
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const { width } = useWindowDimensions();
  const isCompact = width < 480;
  const { contentStyle } = useResponsive();
  const { profile, profileLoading } = useAuth();
  const resolvedProfile = profileProp ?? profile;
  const skills = Array.isArray(resolvedProfile?.stackConfirmed)
    ? resolvedProfile.stackConfirmed
    : [];
  const stats = resolvedProfile?.stats ?? {};
  const activity = resolvedProfile?.activity ?? [];
  const hasSkills = skills.length > 0;
  const hasStats = Boolean(stats && Object.keys(stats).length > 0);
  const hasActivity = activity.length > 0;
  const displayName = resolvedProfile?.username ?? 'Profile';
  const tagline = resolvedProfile?.bio ?? 'Complete your profile to unlock stats.';
  const progressText = resolvedProfile?.progressText ?? null;
  const progressValue = resolvedProfile?.progressPercent ?? 0;
  const badges = Array.isArray(resolvedProfile?.badges) ? resolvedProfile.badges : [];
  const badgeMeta = useMemo(
    () =>
      badges
        .map((key) => badgeCatalog.find((badge) => badge.key === key))
        .filter(Boolean),
    [badges]
  );
  const prevBadgeCount = useRef(0);
  const toastAnim = useRef(new Animated.Value(0)).current;
  const [toastText, setToastText] = useState('');
  const { refreshProfile } = useAuth();
  const statTiles = [
    { id: 'posts', label: 'Posts', value: stats.postsCount ?? 0 },
    { id: 'comments', label: 'Comments', value: stats.commentsCount ?? 0 },
    { id: 'messages', label: 'Messages', value: stats.messagesCount ?? 0 },
    { id: 'likes', label: 'Likes', value: stats.likesReceivedCount ?? 0 },
  ];

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  useEffect(() => {
    if (badges.length > prevBadgeCount.current && prevBadgeCount.current > 0) {
      const newest = badges[badges.length - 1];
      const meta = badgeCatalog.find((badge) => badge.key === newest);
      setToastText(meta?.title ? `${meta.title} unlocked` : 'New badge unlocked');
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
  }, [badges.length, toastAnim]);

  useFocusEffect(
    useCallback(() => {
      refreshProfile?.();
    }, [refreshProfile])
  );

  const pulseBorder = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(90, 220, 255, 0.35)', 'rgba(157, 0, 255, 0.65)'],
  });
  const pulseShadow = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.18, 0.38],
  });

  return (
    <View style={styles.container}>
      <BackgroundPulse />
      <ScrollView style={styles.container} contentContainerStyle={[styles.content, contentStyle]}>
        {profileLoading ? <Loader /> : null}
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
        <View style={[styles.heroRow, isCompact && styles.rowCompact]}>
          <MotionView delay={40}>
            <Animated.View
              style={[
                styles.profileCard,
                isCompact && styles.cardCompact,
                { borderColor: pulseBorder, shadowOpacity: pulseShadow },
              ]}>
              <View style={styles.profileHeader}>
                <View style={styles.avatarRing}>
                  {resolvedProfile?.photoURL ? (
                    <Image source={{ uri: resolvedProfile.photoURL }} style={styles.avatarImage} />
                  ) : (
                    <View style={styles.avatarCore} />
                  )}
                </View>
                <Text style={styles.name}>{displayName}</Text>
                <Text style={styles.tagline}>{tagline}</Text>
              </View>
              {progressText ? (
                <>
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${progressValue}%` }]} />
                  </View>
                  <Text style={styles.progressText}>{progressText}</Text>
                </>
              ) : (
                <Text style={styles.progressHint}>Progress will appear here.</Text>
              )}
              <NeonButton label="Edit Profile" onPress={onEditProfile} />
            </Animated.View>
          </MotionView>

          <MotionView delay={120}>
            <View
              style={[
                styles.cardStack,
                styles.chartStack,
                isCompact && styles.stackCompact,
              ]}>
              <Text style={styles.cardTitleFloating}>Habit Tracker</Text>
              <Animated.View
                style={[
                  styles.chartCard,
                  isCompact && styles.cardCompact,
                  { borderColor: pulseBorder, shadowOpacity: pulseShadow },
                ]}>
                <View style={styles.chartBars}>
                  {hasActivity ? (
                    activity.map((height, index) => (
                      <View key={`bar-${index}`} style={styles.barWrap}>
                        <View style={[styles.bar, { height }]} />
                        <Text style={styles.barLabel}>{index + 1}</Text>
                      </View>
                    ))
                  ) : (
                    <Text style={styles.emptyText}>No activity yet.</Text>
                  )}
                </View>
              </Animated.View>
            </View>
          </MotionView>
        </View>

        <View style={[styles.gridRow, isCompact && styles.rowCompact]}>
          <MotionView delay={200}>
            <View
              style={[
                styles.cardStack,
                styles.skillStack,
                isCompact && styles.stackCompact,
              ]}>
              <Text style={styles.cardTitleFloating}>Skill Tracker</Text>
              <Animated.View
                style={[
                  styles.skillCard,
                  isCompact && styles.cardCompact,
                  { borderColor: pulseBorder, shadowOpacity: pulseShadow },
                ]}>
                {hasSkills ? (
                  skills.map((skill) => (
                    <View key={skill} style={styles.skillRow}>
                      <Text style={styles.skillLabel}>#{skill}</Text>
                      <View style={styles.skillBar}>
                        <View style={[styles.skillFill, { width: '70%' }]} />
                      </View>
                    </View>
                  ))
                ) : (
                  <Text style={styles.emptyText}>No skills yet.</Text>
                )}
              </Animated.View>
            </View>
          </MotionView>

          <MotionView delay={260}>
            <View
              style={[
                styles.cardStack,
                styles.statsStack,
                isCompact && styles.stackCompact,
              ]}>
              <Text style={styles.cardTitleFloating}>Session Stats</Text>
              <Animated.View
                style={[
                  styles.statsCard,
                  isCompact && styles.cardCompact,
                  { borderColor: pulseBorder, shadowOpacity: pulseShadow },
                ]}>
                {hasStats ? (
                  <View style={styles.statsGrid}>
                    {statTiles.map((item) => (
                      <View key={item.id} style={styles.statTile}>
                        <Text style={styles.statValue}>{item.value}</Text>
                        <Text style={styles.statLabel}>{item.label}</Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.emptyText}>No stats yet.</Text>
                )}
              </Animated.View>
            </View>
          </MotionView>
        </View>

        <MotionView delay={320}>
          <View
            style={[
              styles.cardStack,
              styles.badgeStack,
              isCompact && styles.stackCompact,
            ]}>
            <Text style={styles.cardTitleFloating}>Badges</Text>
            <Animated.View
              style={[
                styles.badgeCard,
                isCompact && styles.cardCompact,
                { borderColor: pulseBorder, shadowOpacity: pulseShadow },
              ]}>
              {badgeMeta.length ? (
                <View style={styles.badgeWrap}>
                  {badgeMeta.map((badge) => (
                    <View key={badge.key} style={styles.badgePill}>
                      {badge.iconName ? (
                        <MaterialIcons name={badge.iconName} size={16} color={Colors.secondary} />
                      ) : null}
                      <Text style={styles.badgeText}>{badge.title}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={styles.emptyText}>No badges yet.</Text>
              )}
            </Animated.View>
          </View>
        </MotionView>
        <View style={styles.logoutWrap}>
          <Pressable onPress={onLogout}>
            <Text style={styles.logout}>Logout</Text>
          </Pressable>
        </View>
      </ScrollView>
      <ScreenTour
        screenKey="Profile"
        title="Profile Tour"
        items={[
          { icon: 'edit', title: 'Edit Profile', text: 'Update your avatar, bio, and stack tags.' },
          { icon: 'military-tech', title: 'Badges', text: 'Unlocked badges appear in your badges card.' },
          { icon: 'logout', title: 'Logout', text: 'Logout is always available at the bottom.' },
        ]}
      />
    </View>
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
  heroRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowCompact: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  cardStack: {
    alignItems: 'stretch',
    gap: Spacing.xs,
  },
  stackCompact: {
    width: '100%',
    minWidth: 0,
    alignSelf: 'stretch',
  },
  chartStack: {
    flex: 1,
    minWidth: 220,
  },
  skillStack: {
    flex: 1,
    minWidth: 240,
  },
  statsStack: {
    flex: 1,
    minWidth: 220,
  },
  badgeStack: {
    width: '100%',
  },
  profileHeader: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  profileCard: {
    flex: 1,
    minWidth: 240,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  cardCompact: {
    minWidth: 0,
    width: '100%',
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
  avatarCore: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: Colors.surfaceGlow,
  },
  name: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontFamily: Fonts.body,
    textAlign: 'center',
  },
  tagline: {
    color: Colors.secondary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: Fonts.display,
    textAlign: 'center',
  },
  progressBar: {
    height: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(157, 0, 255, 0.2)',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: Colors.primary,
  },
  progressText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  progressHint: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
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
  logout: {
    color: Colors.accent,
    textTransform: 'uppercase',
    fontSize: 12,
    letterSpacing: 1,
    fontFamily: Fonts.display,
  },
  chartCard: {
    flex: 1,
    minWidth: 220,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  cardTitle: {
    color: Colors.secondary,
    fontSize: 14,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    textShadowColor: Colors.panelAccent,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    textAlign: 'center',
  },
  cardTitleFloating: {
    color: Colors.secondary,
    fontSize: 14,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    textShadowColor: Colors.panelAccent,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    alignSelf: 'center',
  },
  chartBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  barWrap: {
    alignItems: 'center',
    gap: 6,
  },
  bar: {
    width: 18,
    borderRadius: 10,
    backgroundColor: Colors.primary,
  },
  barLabel: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontFamily: Fonts.body,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  gridRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skillCard: {
    flex: 1,
    minWidth: 240,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  skillRow: {
    gap: Spacing.xs,
  },
  skillLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  skillBar: {
    height: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(66, 226, 255, 0.15)',
  },
  skillFill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: Colors.secondary,
  },
  statsCard: {
    flex: 1,
    minWidth: 220,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  statTile: {
    width: '47%',
    backgroundColor: 'rgba(157, 0, 255, 0.12)',
    borderRadius: Radius.md,
    padding: Spacing.sm,
    gap: 4,
  },
  statValue: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontFamily: Fonts.body,
  },
  statLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    textTransform: 'uppercase',
    fontFamily: Fonts.display,
  },
  logoutWrap: {
    marginTop: Spacing.lg,
    alignItems: 'center',
    paddingBottom: Spacing.lg,
  },
  badgeCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  badgeWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  badgePill: {
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: Colors.surfaceGlow,
    gap: 4,
  },
  badgeText: {
    color: Colors.secondary,
    fontSize: 11,
    fontFamily: Fonts.display,
  },
});
