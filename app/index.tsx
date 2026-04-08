import { useEffect, useState } from 'react';
import { useFonts } from 'expo-font';

import AppNavigator from './user/Navigation/AppNavigator';
import { AuthProvider } from './user/state/AuthContext';
import { BadgeProvider } from './user/state/BadgeContext';
import InAppNotificationBridge from './user/components/InAppNotificationBridge';
import { warmStartupCache } from './user/services/startupCache';

export default function Index() {
  const [loaded] = useFonts({
    'Orbitron-Regular': require('../assets/fonts/Orbitron/static/Orbitron-Regular.ttf'),
    'Orbitron-Medium': require('../assets/fonts/Orbitron/static/Orbitron-Medium.ttf'),
    'Orbitron-Bold': require('../assets/fonts/Orbitron/static/Orbitron-Bold.ttf'),
    'Orbitron-Black': require('../assets/fonts/Orbitron/static/Orbitron-Black.ttf'),
    'Rajdhani-Light': require('../assets/fonts/Rajdhani/Rajdhani-Light.ttf'),
    'Rajdhani-Regular': require('../assets/fonts/Rajdhani/Rajdhani-Regular.ttf'),
    'Rajdhani-Medium': require('../assets/fonts/Rajdhani/Rajdhani-Medium.ttf'),
    'Rajdhani-SemiBold': require('../assets/fonts/Rajdhani/Rajdhani-SemiBold.ttf'),
    'Rajdhani-Bold': require('../assets/fonts/Rajdhani/Rajdhani-Bold.ttf'),
  });
  const [cacheReady, setCacheReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    if (!loaded) {
      return () => {
        mounted = false;
      };
    }

    warmStartupCache().finally(() => {
      if (mounted) {
        setCacheReady(true);
      }
    });

    return () => {
      mounted = false;
    };
  }, [loaded]);

  if (!loaded || !cacheReady) {
    return null;
  }
  return (
    <AuthProvider>
      <BadgeProvider>
        <InAppNotificationBridge />
        <AppNavigator />
      </BadgeProvider>
    </AuthProvider>
  );
}
