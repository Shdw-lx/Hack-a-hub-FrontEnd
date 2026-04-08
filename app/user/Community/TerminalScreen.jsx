import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useCallback, useEffect, useState } from 'react';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import BackNavigator from '../components/BackNavigator';
import BackgroundPulse from '../components/BackgroundPulse';
import MotionView from '../components/MotionView';
import useResponsive from '../components/useResponsive';
import ScreenTour from '../components/ScreenTour';
import Loader from '../components/Loader';
import { useAppAlert } from '../components/AppAlertProvider';
import { useAuth } from '../state/AuthContext';
import {
  getUnreadNotificationsCount,
  listMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../../src/api/notifications';
import { getUser } from '../../../src/api/users';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function TerminalScreen({ onBack, navigation }) {
  const { contentStyle } = useResponsive();
  const { token } = useAuth();
  const { showAlert } = useAppAlert();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(0);
  const [userCache, setUserCache] = useState({});

  const setTabUnread = useCallback(
    (count) => {
      const parent = navigation?.getParent?.();
      if (parent?.setParams) {
        parent.setParams({ terminalUnread: count });
      }
    },
    [navigation]
  );

  const fetchUnread = useCallback(async () => {
    if (!token) return;
    try {
      const data = await getUnreadNotificationsCount(token);
      const count = Number(data?.unread ?? 0);
      setUnread(count);
      setTabUnread(count);
    } catch {
      // ignore
    }
  }, [setTabUnread, token]);

  const fetchNotifs = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await listMyNotifications(token, { limit: 40 });
      const list = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
      setItems(list);
      await fetchUnread();
    } catch (error) {
      showAlert('Terminal Load Failed', error.message);
    } finally {
      setLoading(false);
    }
  }, [fetchUnread, showAlert, token]);

  useFocusEffect(
    useCallback(() => {
      fetchNotifs();
    }, [fetchNotifs])
  );

  /*useEffect(() => {
    if (!token || !items.length) return;
    const missing = items.map((event) => event?.fromUid).filter((uid) => uid && !userCache[uid]);
    if (!missing.length) return;
    const unique = Array.from(new Set(missing));
    let mounted = true;
    (async () => {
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
      if (!mounted) return;
      setUserCache((prev) => {
        const next = { ...prev };
        results.forEach((item) => {
          if (item.uid) {
            next[item.uid] = item;
          }
        });
        return next;
      });
    })();
    return () => {
      mounted = false;
    };
  }, [items, token]);*/

  useEffect(() => {

    if (!token || !items.length) return;

    const missing = items
      .map((event) => event?.fromUid)
      .filter((uid) => uid && !userCache[uid]);

      if (!missing.length) return;

      const unique = Array.from(new Set(missing));

      let mounted = true;

      (async() => {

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

        if (!mounted) return;

        setUserCache((prev) => {

          const next = { ...prev };

          results.forEach((item) => {

            if (item.uid)
              next[item.uid] = item;
          });
          return next;
        });
      })();

      return () => {

        mounted = false;
      };
  }, [items, token]);  

  const handleMarkAll = async () => {
    if (!token) return;
    try {
      await markAllNotificationsRead(token);
      await fetchNotifs();
    } catch (error) {
      showAlert('Mark Read Failed', error.message);
    }
  };

  const handleOpen = async (notif) => {
    if (!token || !notif?.id) return;
    try {
      if (!notif.readAt) {
        await markNotificationRead(token, notif.id);
        await fetchUnread();
      }
      const data = normalizeData(notif?.data);
      const chatId = data?.chatId ?? null;
      const postId = data?.postId ?? null;
      if (chatId) {
        const senderUid = notif?.fromUid ?? null;
        const sender = senderUid ? userCache?.[senderUid] : null;
        const receiver =
          senderUid
            ? {
                uid: senderUid,
                name: sender?.username ?? senderUid,
                avatar: sender?.photoURL ?? null,
              }
            : undefined;
        navigation?.getParent?.()?.navigate('ChatTab', {
          screen: 'ChatRoom',
          params: { chatId, receiver },
        });
        return;
      }
      if (postId) {
        navigation?.getParent?.()?.navigate('FeedTab', {
          screen: 'PostDetail',
          params: { postId },
        });
      }
    } catch {
      // ignore
    }
  };

  const hasItems = items.length > 0;
  const hasUnreadButEmpty = unread > 0 && !hasItems;

  return (
    <BackNavigator onBack={onBack} title="Terminal" style={styles.container}>
      <BackgroundPulse />
      <ScrollView contentContainerStyle={[styles.content, contentStyle]}>
        <MotionView delay={40}>
          <View style={styles.headerRow}>
            <Text style={styles.subtitle}>Recent signals tied to your activity.</Text>
            <Pressable style={styles.markAll} onPress={handleMarkAll}>
              <MaterialIcons name="done-all" size={16} color={Colors.panelAccent} />
              <Text style={styles.markAllText}>Mark all read</Text>
            </Pressable>
          </View>
          {unread > 0 ? <Text style={styles.unreadText}>{unread} unread</Text> : null}
        </MotionView>
        {loading ? <Loader /> : null}
        <View style={styles.list}>
	          {hasItems ? (
	            items.map((event, index) => (
	              <MotionView key={event.id ?? `notif-${index}`} delay={120 + index * 60}>
	                <Pressable onPress={() => handleOpen(event)}>
	                  <View style={[styles.card, !event.readAt && styles.cardUnread]}>
	                    <View style={styles.cardHeader}>
	                      <View style={styles.cardHeaderLeft}>
	                        <View style={styles.eventIconWrap}>
	                          <MaterialIcons
	                            name={eventIconMeta(event).name}
	                            size={18}
	                            color={eventIconMeta(event).color}
	                          />
	                        </View>
	                        <Text style={styles.cardTitle}>{safeText(buildTitle(event, userCache))}</Text>
	                      </View>
	                      <Text style={styles.cardTime}>{safeText(formatTime(event.createdAt))}</Text>
	                    </View>
	                    <Text style={styles.cardText}>{safeText(renderBody(event))}</Text>
	                  </View>
	                </Pressable>
              </MotionView>
            ))
          ) : hasUnreadButEmpty ? (
            <MotionView delay={120}>
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>Signals missing</Text>
                <Text style={styles.emptyText}>
                  Unread count exists but the list is empty. This usually means the backend is writing notifications
                  to a different collection than the one used by the list endpoint.
                </Text>
              </View>
            </MotionView>
          ) : (
            <MotionView delay={120}>
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>No signals yet</Text>
                <Text style={styles.emptyText}>Notifications will appear here.</Text>
              </View>
            </MotionView>
          )}
        </View>
      </ScrollView>
      <ScreenTour
        screenKey="Terminal"
        title="Terminal Tour"
        items={[
          { icon: 'terminal', title: 'Signals', text: 'This is your activity feed: likes, comments, badges, messages.' },
          { icon: 'update', title: 'Updates', text: 'Open this tab to check what changed since your last session.' },
        ]}
      />
    </BackNavigator>
  );
}

function formatTime(value) {
  if (!value) return '';
  if (typeof value === 'object' && value !== null) {
    const ms =
      typeof value.toMillis === 'function'
        ? value.toMillis()
        : value.seconds
        ? value.seconds * 1000
        : null;
    if (ms) return new Date(ms).toLocaleString();
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString();
}

function renderBody(event) {
  if (!event) return '';
  const body = event.body ?? event.message ?? event.text ?? null;
  if (typeof body === 'string' && body.trim().length) {
    return body;
  }
  const data = event.data;
  if (typeof data === 'string') {
    return data;
  }
  if (data && typeof data === 'object') {
    if (typeof data.body === 'string') return data.body;
    if (typeof data.text === 'string') return data.text;
    if (data.chatId && data.messageId) return `Chat: ${data.chatId}`;
    try {
      return JSON.stringify(data);
    } catch {
      return '';
    }
  }
  return '';
}

function normalizeData(value) {
  if (!value) return null;
  if (typeof value === 'object') return value;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return { text: value };
    }
  }
  return null;
}

function buildTitle(event, userCache) {
  if (!event) return 'Notification';
  const type = String(event.type ?? '').toLowerCase();
  const isMessage = type.includes('message');
  const isLike = type === 'like' || type.includes('like');
  const isComment = type === 'comment' || type.includes('comment');
  const fromUid = event.fromUid ?? null;
  const senderName = fromUid ? userCache?.[fromUid]?.username ?? fromUid : null;
  if (isMessage && senderName) {
    return `Message from @${senderName}`;
  }
  if (isLike && senderName) {
    return `@${senderName} liked your post`;
  }
  if (isComment && senderName) {
    return `@${senderName} commented on your post`;
  }
  return event.title ?? 'Notification';
}

function eventIconMeta(event) {
  const type = String(event?.type ?? '').toLowerCase();
  if (type.includes('message')) return { name: 'chat-bubble-outline', color: Colors.panelAccent };
  if (type.includes('like')) return { name: 'favorite-border', color: Colors.accent };
  if (type.includes('comment')) return { name: 'mode-comment', color: Colors.secondary };
  return { name: 'notifications-none', color: Colors.textSecondary };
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  unreadText: {
    color: Colors.panelAccent,
    fontSize: 11,
    fontFamily: Fonts.display,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: Spacing.xs,
  },
  markAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    backgroundColor: 'rgba(10, 26, 36, 0.25)',
  },
  markAllText: {
    color: Colors.panelAccent,
    fontSize: 11,
    fontFamily: Fonts.display,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  list: {
    gap: Spacing.sm,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.88)',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  cardUnread: {
    borderColor: Colors.panelAccent,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
    minWidth: 0,
  },
  eventIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.18)',
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.title,
    flexShrink: 1,
  },
  cardTime: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontFamily: Fonts.body,
  },
  cardText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  emptyCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.8)',
    padding: Spacing.lg,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
    textAlign: 'center',
  },
});
