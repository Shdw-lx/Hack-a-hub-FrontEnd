import { createNativeStackNavigator } from '@react-navigation/native-stack';

import WelcomeScreen from '../Authentication & User profile/WelcomeScreen';
import OnboardingScreen from '../Authentication & User profile/OnboardingScreen';
import LoginScreen from '../Authentication & User profile/LoginScreen';
import RegisterScreen from '../Authentication & User profile/RegisterScreen';
import ForgotPasswordScreen from '../Authentication & User profile/ForgotPasswordScreen';
import { useAuth } from '../state/AuthContext';
import { getAppStateKey } from '../../../src/storage/appStorage';
import { useEffect, useState } from 'react';

const Stack = createNativeStackNavigator();

export default function AuthStack({ loading }) {
  const { login } = useAuth();
  const [booting, setBooting] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const seen = await getAppStateKey('hasSeenOnboarding', false);
      if (mounted) {
        setHasSeenOnboarding(Boolean(seen));
        setBooting(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (booting) {
    return null;
  }

  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={hasSeenOnboarding ? 'Welcome' : 'Onboarding'}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Welcome">
        {(props) => (
          <WelcomeScreen
            {...props}
            onLogin={() => props.navigation.navigate('Login')}
            onRegister={() => props.navigation.navigate('Register')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Login">
        {(props) => (
          <LoginScreen
            {...props}
            onForgot={() => props.navigation.navigate('Forgot')}
            onRegister={() => props.navigation.navigate('Register')}
            onSuccess={login}
            loading={loading}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Register">
        {(props) => (
          <RegisterScreen
            {...props}
            onLogin={() => props.navigation.navigate('Login')}
            onSuccess={login}
            loading={loading}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Forgot">
        {(props) => <ForgotPasswordScreen {...props} onBack={() => props.navigation.goBack()} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
