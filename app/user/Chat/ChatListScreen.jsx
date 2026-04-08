import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import BackgroundPulse from '../components/BackgroundPulse';
import NeonButton from '../components/NeonButton';
import MotionView from '../components/MotionView';
import useResponsive from '../components/useResponsive';
import Loader from '../components/Loader';
import { useAppAlert } from '../components/AppAlertProvider';
import ScreenTour from '../components/ScreenTour';
import { listConversations } from '../../../src/api/chat';
import { getUser } from '../../../src/api/users';
import { useAuth } from '../state/AuthContext';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';
import { prefetchImages } from '../services/imageCache';

export default function ChatListScreen({ onOpenChat, onNewChat, onViewHistory, navigation }) {
  const { contentStyle } = useResponsive();
  const { showAlert } = useAppAlert();
  const { token, user } = useAuth();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [userCache, setUserCache] = useState({});
  const hasChats = chats.length > 0;
  const totalUnread = chats.reduce((sum, chat) => sum + (chat.unread || 0), 0);

  const fetchConversations = useCallback(async ({ isRefresh } = {}) => {
    if (!token || !user?.uid) {
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await listConversations(token, user.uid);
      const items = Array.isArray(data) ? data : data?.data ?? [];
      const normalized = items.map((item) => normalizeConversation(item, user.uid));
      setChats(normalized);

      const missing = normalized
        .map((chat) => chat.receiver?.uid)
        .filter((uid) => uid && !userCache[uid]);
      if (missing.length) {
        const unique = Array.from(new Set(missing));
        const results = await Promise.all(
          unique.map(async (uid) => {
            try {
              const data = await getUser(uid, token);
              return { uid, username: data?.username, photoURL: data?.photoURL };
            } catch {
              return { uid, username: null, photoURL: null };
            }
          })
        );
        setUserCache((prev) => {
          const next = { ...prev };
          results.forEach((item) => {
            if (item.uid) {
              next[item.uid] = item;
            }
          });
          return next;
        });
      }
    } catch (error) {
      showAlert('Chats Load Failed', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, user?.uid, userCache]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useFocusEffect(
    useCallback(() => {
      if (!token || !user?.uid) {
        return;
      }
      fetchConversations({ isRefresh: true });
    }, [fetchConversations, token, user?.uid])
  );

  useEffect(() => {
    const parent = navigation?.getParent?.();
    if (parent?.setParams) {
      parent.setParams({ unreadCount: totalUnread });
    }
  }, [navigation, totalUnread]);

  useEffect(() => {
    const uris = [
      ...chats.map((chat) => chat?.receiver?.avatar),
      ...Object.values(userCache).map((item) => item?.photoURL),
    ].filter((item) => typeof item === 'string');
    prefetchImages(uris);
  }, [chats, userCache]);

  return (
    <View style={styles.container}>
      <BackgroundPulse />
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, contentStyle]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => fetchConversations({ isRefresh: true })} />
        }>
        {loading ? <Loader /> : null}
        <MotionView delay={40}>
          <View style={styles.header}>
            <Text style={styles.title}>Messages</Text>
            <NeonButton label="New Chat" onPress={onNewChat} />
          </View>
        </MotionView>
        <View style={styles.list}>
          {hasChats ? (
            chats.map((chat, index) => (
              <MotionView key={chat.id ?? `chat-${index}`} delay={120 + index * 70}>
                <Pressable onPress={() => onOpenChat?.(hydrateChat(chat, userCache))}>
                  <View style={styles.card}>
                    <View style={styles.cardLeft}>
                      <Text style={styles.name}>{resolveName(chat, userCache)}</Text>
                      <Text style={styles.last}>{safeText(chat.last)}</Text>
                    </View>
                    <View style={styles.cardMeta}>
                      <Text style={styles.time}>{safeText(chat.time)}</Text>
                      {chat.unread > 0 ? (
                        <View style={styles.badge}>
                          <Text style={styles.badgeText}>
                            {chat.unread > 99 ? '99+' : chat.unread}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                </Pressable>
              </MotionView>
            ))
          ) : (
            <MotionView delay={120}>
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>No chats yet</Text>
                <Text style={styles.emptyText}>
                  Start a new conversation to see it here.
                </Text>
              </View>
            </MotionView>
          )}
        </View>
        <View style={styles.spacer} />
      </ScrollView>
      <View style={styles.floatingActions}>
        <Pressable style={styles.fab} onPress={() => {}}>
          <MaterialIcons name="search" size={20} color={Colors.panelAccent} />
        </Pressable>
        <Pressable style={styles.fab} onPress={onViewHistory}>
          <MaterialIcons name="history" size={20} color={Colors.panelAccent} />
        </Pressable>
      </View>
      <ScreenTour
        screenKey="ChatList"
        title="Chats Tour"
        items={[
          { icon: 'add', title: 'New Chat', text: 'Start a new conversation with another user.' },
          { icon: 'mark-chat-unread', title: 'Unread', text: 'Unread counts appear on each conversation card.' },
          { icon: 'history', title: 'History', text: 'Review recent call history from the bottom action.' },
        ]}
      />
    </View>
  );
}

function normalizeConversation(raw = {}, currentUid) {
  const id = safeId(raw.id ?? raw._id ?? raw.chatId ?? raw.conversationId);
  const participants = Array.isArray(raw.participants) ? raw.participants : [];
  const otherUid =
    participants.find((participant) => participant !== currentUid) ??
    raw.otherUid ??
    raw.receiverUid ??
    null;
  const unreadCounts = raw.unreadCounts ?? {};
  const unread = coerceCount(
    raw.unread ??
      unreadCounts?.[currentUid] ??
      raw.userCount ??
      raw.usercount ??
      raw.unreadCount ??
      0
  );
  const name = 'New Chat';
  const lastMessage = toDisplayText(raw.lastMessage, 'No messages yet');
  const lastTime = formatTime(raw.lastMessageAt || raw.updatedAt || raw.createdAt);

  return {
    id,
    name,
    last: lastMessage,
    time: lastTime,
    unread,
    receiver: {
      name,
      status: 'Active',
      avatar: null,
      uid: otherUid,
    },
  };
}

function formatTime(value) {
  if (!value) {
    return '';
  }
  if (typeof value === 'object' && value.seconds) {
    return new Date(value.seconds * 1000).toLocaleDateString();
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString();
}

function resolveName(chat, userCache) {
  const uid = chat.receiver?.uid;
  if (uid && userCache?.[uid]?.username) {
    return userCache[uid].username;
  }
  return chat.name;
}

function hydrateChat(chat, userCache) {
  const uid = chat.receiver?.uid;
  const cached = uid ? userCache?.[uid] : null;
  if (!cached) {
    return chat;
  }
  return {
    ...chat,
    receiver: {
      ...chat.receiver,
      name: cached.username ?? chat.receiver?.name,
      avatar: cached.photoURL ?? chat.receiver?.avatar,
    },
  };
}

function safeText(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function safeId(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  if (typeof value === 'object') {
    const candidate = value.id ?? value._id ?? null;
    if (typeof candidate === 'string') return candidate;
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

function coerceCount(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function toDisplayText(value, fallback = '') {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') return value || fallback;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (typeof value === 'object') {
    const candidate =
      value.text ?? value.body ?? value.message ?? value.title ?? null;
    if (typeof candidate === 'string' && candidate.trim().length) return candidate;
    try {
      return JSON.stringify(value);
    } catch {
      return fallback;
    }
  }
  return fallback;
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
  header: {
    gap: Spacing.sm,
  },
  title: {
    color: Colors.secondary,
    fontSize: 20,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    textShadowColor: Colors.panelAccent,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10,
  },
  spacer: {
    height: Spacing.lg,
  },
  floatingActions: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: Spacing.lg + 56,
    gap: Spacing.sm,
  },
  fab: {
    width: 44,
    height: 44,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.85)',
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  list: {
    gap: Spacing.sm,
  },
  emptyCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.8)',
    padding: Spacing.xl,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 12,
    textAlign: 'center',
    fontFamily: Fonts.body,
  },
  card: {
    backgroundColor: 'rgba(16, 22, 30, 0.72)',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOpacity: 0.14,
    shadowRadius: 10,
  },
  cardLeft: {
    flex: 1,
    paddingRight: Spacing.sm,
  },
  cardMeta: {
    alignItems: 'flex-end',
    gap: 6,
  },
  badge: {
    minWidth: 22,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.panelAccent,
    backgroundColor: 'rgba(10, 26, 36, 0.8)',
    alignItems: 'center',
  },
  badgeText: {
    color: Colors.panelAccent,
    fontSize: 10,
    fontFamily: Fonts.display,
  },
  name: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.body,
  },
  last: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
    fontFamily: Fonts.body,
  },
  time: {
    color: Colors.secondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
});
