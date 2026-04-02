import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';

import TVReveal from '../components/TVReveal';
import { useBadges } from '../state/BadgeContext';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function HomeTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { width } = useWindowDimensions();
  const isCompact = width < 480;
  const showLabels = width >= 420;
  const badges = useBadges();
  const currentRoute = state.routes[state.index];
  const focusedRouteName = getFocusedRouteNameFromRoute(currentRoute);
  const hideTabBar =
    currentRoute.name === 'ChatTab' &&
    (focusedRouteName === 'Call' || focusedRouteName === 'ChatRoom');

  if (hideTabBar) {
    return null;
  }

  const isFocused = (routeName) => state.routes[state.index].name === routeName;
  const chatRoute = state.routes.find((route) => route.name === 'ChatTab');
  const unreadCount = coerceCount(badges?.chatUnread ?? chatRoute?.params?.unreadCount ?? 0);
  const terminalRoute = state.routes.find((route) => route.name === 'TerminalTab');
  const terminalUnread = coerceCount(badges?.terminalUnread ?? terminalRoute?.params?.terminalUnread ?? 0);

  const openCreate = (postType) => {
    setShowCreateModal(false);
    navigation.navigate('FeedTab', {
      screen: 'CreatePost',
      params: { postType },
    });
  };

  return (
    <>
      <View style={[styles.tabBar, { paddingBottom: insets.bottom + Spacing.sm }]}>
        <Pressable
          onPress={() => navigation.navigate('FeedTab')}
          style={[
            styles.tabButton,
            isCompact && styles.tabButtonCompact,
            isFocused('FeedTab') && styles.tabButtonActive,
          ]}>
          <MaterialIcons
            name="dynamic-feed"
            size={18}
            color={isFocused('FeedTab') ? Colors.secondary : Colors.textSecondary}
          />
          {showLabels ? (
            <Text style={isFocused('FeedTab') ? styles.tabTextActive : styles.tabText}>Feed</Text>
          ) : null}
        </Pressable>
        <Pressable
          onPress={() => navigation.navigate('CommunityTab')}
          style={[
            styles.tabButton,
            isCompact && styles.tabButtonCompact,
            isFocused('CommunityTab') && styles.tabButtonActive,
          ]}>
          <MaterialIcons
            name="grid-view"
            size={18}
            color={isFocused('CommunityTab') ? Colors.secondary : Colors.textSecondary}
          />
          {showLabels ? (
            <Text style={isFocused('CommunityTab') ? styles.tabTextActive : styles.tabText}>
              Hub
            </Text>
          ) : null}
        </Pressable>
        <Pressable
          onPress={() => navigation.navigate('ChatTab')}
          style={[
            styles.tabButton,
            isCompact && styles.tabButtonCompact,
            isFocused('ChatTab') && styles.tabButtonActive,
          ]}>
          <View style={styles.tabIconWrap}>
            <MaterialIcons
              name="chat-bubble-outline"
              size={18}
              color={isFocused('ChatTab') ? Colors.secondary : Colors.textSecondary}
            />
            {unreadCount > 0 ? (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Text>
              </View>
            ) : null}
          </View>
          {showLabels ? (
            <Text style={isFocused('ChatTab') ? styles.tabTextActive : styles.tabText}>Chat</Text>
          ) : null}
        </Pressable>
        <Pressable style={styles.plusButton} onPress={() => setShowCreateModal(true)}>
          <MaterialIcons name="add" size={24} color={Colors.panelAccent} />
        </Pressable>
        <Pressable
          onPress={() => navigation.navigate('TerminalTab')}
          style={[
            styles.tabButton,
            isCompact && styles.tabButtonCompact,
            isFocused('TerminalTab') && styles.tabButtonActive,
          ]}>
          <View style={styles.tabIconWrap}>
            <MaterialIcons
              name="terminal"
              size={18}
              color={isFocused('TerminalTab') ? Colors.secondary : Colors.textSecondary}
            />
            {terminalUnread > 0 ? <View style={styles.tabDot} /> : null}
          </View>
          {showLabels ? (
            <Text style={isFocused('TerminalTab') ? styles.tabTextActive : styles.tabText}>
              Terminal
            </Text>
          ) : null}
        </Pressable>
        <Pressable
          onPress={() => navigation.navigate('AiTab')}
          style={[
            styles.tabButton,
            isCompact && styles.tabButtonCompact,
            isFocused('AiTab') && styles.tabButtonActive,
          ]}>
          <MaterialIcons
            name="auto-awesome"
            size={18}
            color={isFocused('AiTab') ? Colors.secondary : Colors.textSecondary}
          />
          {showLabels ? (
            <Text style={isFocused('AiTab') ? styles.tabTextActive : styles.tabText}>AI</Text>
          ) : null}
        </Pressable>
        <Pressable
          onPress={() => navigation.navigate('ProfileTab')}
          style={[
            styles.tabButton,
            isCompact && styles.tabButtonCompact,
            isFocused('ProfileTab') && styles.tabButtonActive,
          ]}>
          <MaterialIcons
            name="person-outline"
            size={18}
            color={isFocused('ProfileTab') ? Colors.secondary : Colors.textSecondary}
          />
          {showLabels ? (
            <Text style={isFocused('ProfileTab') ? styles.tabTextActive : styles.tabText}>
              Profile
            </Text>
          ) : null}
        </Pressable>
      </View>
      <Modal
        visible={showCreateModal}
        transparent
        animationType="fade"
        presentationStyle="overFullScreen"
        statusBarTranslucent
        onRequestClose={() => setShowCreateModal(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowCreateModal(false)}>
          <View style={styles.modalCardWrap}>
            <TVReveal>
              <Pressable style={styles.modalCard} onPress={() => {}}>
                <Text style={styles.modalTitle}>Create Post</Text>
                <Text style={styles.modalSubtitle}>Choose a format</Text>
                <View style={styles.modalRow}>
                  <Pressable style={styles.modalButton} onPress={() => openCreate('text')}>
                    <MaterialIcons name="text-fields" size={18} color={Colors.panelAccent} />
                    <Text style={styles.modalButtonText}>Text Post</Text>
                  </Pressable>
                  <Pressable style={styles.modalButton} onPress={() => openCreate('media')}>
                    <MaterialIcons name="image" size={18} color={Colors.panelAccent} />
                    <Text style={styles.modalButtonText}>Media Post</Text>
                  </Pressable>
                </View>
              </Pressable>
            </TVReveal>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

function coerceCount(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  tabButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.sm,
    alignItems: 'center',
    gap: 4,
  },
  tabButtonCompact: {
    flex: 1,
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  tabIconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadge: {
    position: 'absolute',
    top: -6,
    right: -10,
    minWidth: 16,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: Colors.panelAccent,
    backgroundColor: 'rgba(10, 26, 36, 0.9)',
    alignItems: 'center',
  },
  tabBadgeText: {
    color: Colors.panelAccent,
    fontSize: 9,
    fontFamily: Fonts.display,
  },
  tabDot: {
    position: 'absolute',
    top: -4,
    right: -8,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: Colors.panelAccent,
    backgroundColor: 'rgba(10, 26, 36, 0.95)',
  },
  tabButtonActive: {
    backgroundColor: Colors.surfaceGlow,
  },
  tabText: {
    color: Colors.textSecondary,
    fontSize: 12,
    textTransform: 'uppercase',
    fontFamily: Fonts.display,
  },
  tabTextActive: {
    color: Colors.secondary,
    fontSize: 12,
    textTransform: 'uppercase',
    fontFamily: Fonts.display,
  },
  plusButton: {
    width: 44,
    height: 44,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.6)',
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 12, 0.6)',
  },
  modalCardWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    width: '100%',
    alignSelf: 'center',
    marginHorizontal: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(8, 20, 28, 0.96)',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  modalTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontFamily: Fonts.title,
  },
  modalSubtitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  modalRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  modalButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.2)',
    borderRadius: Radius.sm,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(10, 26, 36, 0.35)',
  },
  modalButtonText: {
    color: Colors.panelAccent,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
});
