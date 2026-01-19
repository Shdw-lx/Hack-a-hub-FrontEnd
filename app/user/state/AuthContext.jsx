import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

import { bootstrapMe, getUser, updateUser } from '../../../src/api/users';
import { registerPushToken } from '../../../src/api/push';
import { auth } from '../../../src/firebase';
import { useAppAlert } from '../components/AppAlertProvider';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const bootstrappedRef = useRef({ uid: null, token: null });
  const pushRef = useRef({ uid: null, token: null });
  const { showAlert } = useAppAlert();

  const runBootstrap = async (nextUser, nextToken) => {
    if (!nextUser || !nextToken) {
      return;
    }

    if (
      bootstrappedRef.current.uid === nextUser.uid &&
      bootstrappedRef.current.token === nextToken
    ) {
      return;
    }

    bootstrappedRef.current = { uid: nextUser.uid, token: nextToken };
    setProfileLoading(true);

    try {
      const data = await bootstrapMe(nextToken);
      setProfile(data);
    } catch (error) {
      showAlert('Profile Sync Failed', error.message);
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setToken(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const idToken = await firebaseUser.getIdToken();
        setUser(firebaseUser);
        setToken(idToken);
      } catch (err) {
        showAlert('Erreur authentification', err.message);
      } finally {
        setLoading(false);
      }

    });

    return unsubscribe;
  }, []);

  const login = async (session) => {
    if (session?.user && session?.token) {
      await loginWithToken(session.user, session.token);
      return;
    }

    const currentUser = auth?.currentUser;

    if (!currentUser) {
      showAlert('Login Failed', 'No Firebase session found.');
      return;
    }

    setLoading(true);
    try {
      const idToken = await currentUser.getIdToken();
      setUser(currentUser);
      setToken(idToken);
      await runBootstrap(currentUser, idToken);
    } catch (error) {
      showAlert('Login Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const loginWithToken = async (nextUser, nextToken) => {
    if (!nextUser || !nextToken) {
      showAlert('Login Failed', 'Missing auth session.');
      return;
    }

    setLoading(true);
    try {
      setUser(nextUser);
      setToken(nextToken);
      await runBootstrap(nextUser, nextToken);
    } catch (error) {
      showAlert('Login Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
    } catch (error) {
      showAlert('Logout Failed', error.message);
    } finally {
      setUser(null);
      setToken(null);
      setProfile(null);
      bootstrappedRef.current = { uid: null, token: null };
      pushRef.current = { uid: null, token: null };
      setLoading(false);
    }
  };

  const refreshProfile = useCallback(async () => {
    if (!user || !token) {
      return;
    }

    setProfileLoading(true);
    try {
      const data = await getUser(user.uid, token);
      setProfile(data);
    } catch (error) {
      showAlert('Profile Load Failed', error.message);
    } finally {
      setProfileLoading(false);
    }
  }, [user, token]);

  const saveProfile = async (payload) => {
    if (!user || !token) {
      showAlert('Update Failed', 'Missing auth session.');
      return null;
    }

    setProfileLoading(true);
    try {
      const data = await updateUser(user.uid, payload, token);
      setProfile(data);
      return data;
    } catch (error) {
      showAlert('Update Failed', error.message);
      return null;
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    if (user && token) {
      runBootstrap(user, token);
    }
  }, [user, token]);

  useEffect(() => {
    if (!user || !token) {
      return;
    }
    if (pushRef.current.uid === user.uid && pushRef.current.token) {
      return;
    }

    const register = async () => {
      try {
        const expoToken = await registerForPushNotificationsAsync();
        if (!expoToken) {
          return;
        }
        await registerPushToken(token, expoToken, Platform.OS);
        pushRef.current = { uid: user.uid, token: expoToken };
      } catch (error) {
        showAlert('Push Registration Failed', error.message);
      }
    };

    register();
  }, [user, token]);

  const value = useMemo(
    () => ({
      user,
      token,
      profile,
      loading,
      profileLoading,
      login,
      loginWithToken,
      logout,
      refreshProfile,
      saveProfile,
    }),
    [user, token, profile, loading, profileLoading]
  );

  console.log('AUTHCTX app name:', auth?.app?.name);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;

}

async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'web') {
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    return null;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const projectId =
    Constants?.easConfig?.projectId ??
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.expoConfig?.extra?.projectId;

  const token = await Notifications.getExpoPushTokenAsync(
    projectId ? { projectId } : undefined
  );
  return token?.data ?? null;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
