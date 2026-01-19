import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppTabs from './AppTabs';
import AuthStack from './AuthStack';
import { useAuth } from '../state/AuthContext';
import { Colors } from '../styles/theme';

export default function AppNavigator() {
  const { user, loading } = useAuth();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }} edges={['top']}>
      <NavigationContainer>
        {loading ? null : user ? <AppTabs /> : <AuthStack />}
      </NavigationContainer>
    </SafeAreaView>
  );
}
