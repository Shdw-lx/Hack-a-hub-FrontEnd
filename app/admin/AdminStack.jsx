import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Platform } from 'react-native';

import AdminGateScreen from './AdminGateScreen';
import AdminHomeScreen from './AdminHomeScreen';
import AdminUsersScreen from './AdminUsersScreen';
import AdminPostsScreen from './AdminPostsScreen';
import AdminChatsScreen from './AdminChatsScreen';

const Stack = createNativeStackNavigator();

export default function AdminStack() {
  if (Platform.OS !== 'web') {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="AdminGate">
          {(props) => (
            <AdminGateScreen
              {...props}
              forceMessage="Admin console is web-only."
              readOnly
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminGate" component={AdminGateScreen} />
      <Stack.Screen name="AdminHome" component={AdminHomeScreen} />
      <Stack.Screen name="AdminUsers" component={AdminUsersScreen} />
      <Stack.Screen name="AdminPosts" component={AdminPostsScreen} />
      <Stack.Screen name="AdminChats" component={AdminChatsScreen} />
    </Stack.Navigator>
  );
}

