import { useFonts } from 'expo-font';

import AppNavigator from './user/Navigation/AppNavigator';
import { AuthProvider } from './user/state/AuthContext';
import { BadgeProvider } from './user/state/BadgeContext';
import InAppNotificationBridge from './user/components/InAppNotificationBridge';

export default function Index() {
  const [loaded] = useFonts({
    'Orbitron-Regular': require('../assets/fonts/Orbitron_Font_Family_(Fontmirror)/Orbitron Regular 400.ttf'),
    'Orbitron-Medium': require('../assets/fonts/Orbitron_Font_Family_(Fontmirror)/Orbitron Medium 500.ttf'),
    'Orbitron-Bold': require('../assets/fonts/Orbitron_Font_Family_(Fontmirror)/Orbitron Bold 700.ttf'),
    'Orbitron-Black': require('../assets/fonts/Orbitron_Font_Family_(Fontmirror)/Orbitron Black 900.ttf'),
    'Rajdhani-Light': require('../assets/fonts/Rajdhani_Font_Family_(Fontmirror)/Rajdhani Light 300.ttf'),
    'Rajdhani-Regular': require('../assets/fonts/Rajdhani_Font_Family_(Fontmirror)/Rajdhani Regular 400.ttf'),
    'Rajdhani-Medium': require('../assets/fonts/Rajdhani_Font_Family_(Fontmirror)/Rajdhani Medium 500.ttf'),
    'Rajdhani-SemiBold': require('../assets/fonts/Rajdhani_Font_Family_(Fontmirror)/Rajdhani SemiBold 600.ttf'),
    'Rajdhani-Bold': require('../assets/fonts/Rajdhani_Font_Family_(Fontmirror)/Rajdhani Bold 700.ttf'),
  });

  if (!loaded) {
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
