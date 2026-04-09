import { useEffect, useState } from 'react';
import { useFonts } from 'expo-font';

import AppNavigator from './user/Navigation/AppNavigator';
import { AuthProvider } from './user/state/AuthContext';
import { BadgeProvider } from './user/state/BadgeContext';
import InAppNotificationBridge from './user/components/InAppNotificationBridge';
import { warmStartupCache } from './user/services/startupCache';
import Loader from './user/components/Loader';
import { AppAlertProvider } from './user/components/AppAlertProvider';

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

    const timeout = setTimeout(() => {

      if (mounted)
        setCacheReady(true);

    }, 5000);

    const init = async() => {

      try {

        await warmStartupCache();
      } catch (e) {

        console.log("Error warming startup cache:", e);
      } finally {

        if (mounted)
          setCacheReady(true);
          clearTimeout(timeout)
      }
    };

    if (loaded) init();

    return () => {
      mounted = false;
    };
  }, [loaded]);

  if (!loaded || !cacheReady) {
    return <Loader />;
  }
  return (
    <AppAlertProvider>
      <AuthProvider>
        <BadgeProvider>
          <InAppNotificationBridge />
          <AppNavigator />
        </BadgeProvider>
      </AuthProvider>
    </AppAlertProvider>
  );
}
