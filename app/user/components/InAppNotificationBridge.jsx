import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';

import { useAppAlert } from './AppAlertProvider';

export default function InAppNotificationBridge() {
  const { showAlert } = useAppAlert();

  useEffect(() => {
    if (typeof Notifications?.addNotificationReceivedListener !== 'function') {
      return;
    }
    const sub = Notifications.addNotificationReceivedListener((notif) => {
      const content = notif?.request?.content ?? {};
      const title = normalizeText(content.title) || 'Notification';
      const body = normalizeText(content.body);
      showAlert(title, body, { type: 'info', duration: 2600 });
    });
    return () => sub?.remove?.();
  }, [showAlert]);

  return null;
}

function normalizeText(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

