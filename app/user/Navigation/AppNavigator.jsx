import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AppTabs from './AppTabs';
import AuthStack from './AuthStack';
import AdminStack from '../../admin/AdminStack';
import { useAuth } from '../state/AuthContext';
import { Colors } from '../styles/theme';

const RootStack = createNativeStackNavigator();

export default function AppNavigator() {
  const { user, loading } = useAuth();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }} edges={['top','bottom']}>
      <NavigationContainer>
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
          <RootStack.Screen name="Main">
            {() => (loading ? null : user ? <AppTabs /> : <AuthStack />)}
          </RootStack.Screen>
          <RootStack.Screen name="Admin" component={AdminStack} />
        </RootStack.Navigator>
      </NavigationContainer>
    </SafeAreaView>
  );
}
