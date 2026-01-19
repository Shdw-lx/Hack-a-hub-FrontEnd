import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useEffect, useState } from 'react';

import FeedStack from './FeedStack';
import CommunityStack from './CommunityStack';
import TerminalStack from './TerminalStack';
import ChatStack from './ChatStack';
import AiStack from './AiStack';
import ProfileStack from './ProfileStack';
import HomeTabBar from './HomeTabBar';
import AppTourModal from '../components/AppTourModal';
import { getAppStateKey, setAppStateKey } from '../../../src/storage/appStorage';
import { useAppAlert } from '../components/AppAlertProvider';

const Tab = createBottomTabNavigator();

export default function AppTabs() {
  const [tourVisible, setTourVisible] = useState(false);
  const { showAlert } = useAppAlert();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const seen = await getAppStateKey('hasSeenAppTour', false);
        if (mounted && !seen) {
          setTourVisible(true);
        }
      } catch (error) {
        showAlert('Tour Failed', error?.message ?? 'Please try again.');
      }
    })();
    return () => {
      mounted = false;
    };
  }, [showAlert]);

  const handleDone = async () => {
    setTourVisible(false);
    await setAppStateKey('hasSeenAppTour', true);
  };

  return (
    <>
      <Tab.Navigator
        screenOptions={{ headerShown: false }}
        tabBar={(props) => <HomeTabBar {...props} />}>
        <Tab.Screen name="FeedTab" component={FeedStack} />
        <Tab.Screen name="CommunityTab" component={CommunityStack} />
        <Tab.Screen name="ChatTab" component={ChatStack} />
        <Tab.Screen name="TerminalTab" component={TerminalStack} />
        <Tab.Screen name="AiTab" component={AiStack} />
        <Tab.Screen name="ProfileTab" component={ProfileStack} />
      </Tab.Navigator>
      <AppTourModal
        visible={tourVisible}
        onClose={() => setTourVisible(false)}
        onDone={handleDone}
      />
    </>
  );
}
