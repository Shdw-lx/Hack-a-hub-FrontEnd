import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ProfileScreen from '../Authentication & User profile/ProfileScreen';
import EditProfileScreen from '../Authentication & User profile/EditProfileScreen';
import BadgesScreen from '../Gamification/BadgesScreen';
import { useAuth } from '../state/AuthContext';

const Stack = createNativeStackNavigator();

export default function ProfileStack() {
  const { logout } = useAuth();
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Profile">
        {(props) => (
          <ProfileScreen
            {...props}
            onEditProfile={() => props.navigation.navigate('EditProfile')}
            onViewBadges={() => props.navigation.navigate('Badges')}
            onLogout={logout}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="EditProfile">
        {(props) => (
          <EditProfileScreen
            {...props}
            onSave={() => props.navigation.goBack()}
            onCancel={() => props.navigation.goBack()}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Badges">
        {(props) => <BadgesScreen {...props} onBack={() => props.navigation.goBack()} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
