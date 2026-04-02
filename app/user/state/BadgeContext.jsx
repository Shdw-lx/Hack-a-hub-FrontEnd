import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as Notifications from 'expo-notifications';

import { listConversations } from '../../../src/api/chat';
import { getUnreadNotificationsCount } from '../../../src/api/notifications';
import { useAuth } from './AuthContext';

const BadgeContext = createContext({
  chatUnread: 0,
  terminalUnread: 0,
  refreshChatUnread: async () => {},
  refreshTerminalUnread: async () => {},
});

export function BadgeProvider({ children }) {
  const { token, user } = useAuth();
  const [chatUnread, setChatUnread] = useState(0);
  const [terminalUnread, setTerminalUnread] = useState(0);
  const intervalRef = useRef(null);

  const refreshChatUnread = useCallback(async () => {
    if (!token || !user?.uid) return;
    try {
      const data = await listConversations(token, user.uid);
      const items = Array.isArray(data) ? data : data?.data ?? [];
      const total = items.reduce((sum, convo) => sum + coerceCount(convo?.unread ?? 0), 0);
      setChatUnread(total);
    } catch {
      // ignore
    }
  }, [token, user?.uid]);

  const refreshTerminalUnread = useCallback(async () => {
    if (!token) return;
    try {
      const data = await getUnreadNotificationsCount(token);
      setTerminalUnread(coerceCount(data?.unread ?? 0));
    } catch {
      // ignore
    }
  }, [token]);

  useEffect(() => {
    if (!token || !user?.uid) {
      setChatUnread(0);
      setTerminalUnread(0);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    refreshChatUnread();
    refreshTerminalUnread();

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    intervalRef.current = setInterval(() => {
      refreshChatUnread();
      refreshTerminalUnread();
    }, 9000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [refreshChatUnread, refreshTerminalUnread, token, user?.uid]);

  useEffect(() => {
    if (!token || !user?.uid) return;
    if (typeof Notifications?.addNotificationReceivedListener !== 'function') return;
    const sub = Notifications.addNotificationReceivedListener(() => {
      refreshChatUnread();
      refreshTerminalUnread();
    });
    return () => sub?.remove?.();
  }, [refreshChatUnread, refreshTerminalUnread, token, user?.uid]);

  const value = useMemo(
    () => ({ chatUnread, terminalUnread, refreshChatUnread, refreshTerminalUnread }),
    [chatUnread, refreshChatUnread, refreshTerminalUnread, terminalUnread]
  );

  return <BadgeContext.Provider value={value}>{children}</BadgeContext.Provider>;
}

export function useBadges() {
  return useContext(BadgeContext);
}

function coerceCount(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

