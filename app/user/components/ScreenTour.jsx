import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import AppTourModal from './AppTourModal';
import { getAppStateKey, setAppStateKey } from '../../../src/storage/appStorage';

export default function ScreenTour({
  screenKey,
  title,
  items,
  mode = 'once',
  doneLabel,
}) {
  const [visible, setVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      (async () => {
        const storageKey = `tourSeen:${screenKey}`;
        const seen = await getAppStateKey(storageKey, false);
        if (!mounted) return;
        if (mode === 'always' || !seen) {
          setVisible(true);
        }
      })();
      return () => {
        mounted = false;
      };
    }, [mode, screenKey])
  );

  const dismiss = async () => {
    setVisible(false);
    if (mode !== 'always') {
      await setAppStateKey(`tourSeen:${screenKey}`, true);
    }
  };

  if (!visible) {
    return null;
  }

  return (
    <AppTourModal
      visible={visible}
      onClose={dismiss}
      onDone={dismiss}
      title={title}
      items={items}
      doneLabel={doneLabel}
    />
  );
}

