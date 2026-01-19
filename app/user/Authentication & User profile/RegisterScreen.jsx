import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useEffect, useRef, useState } from 'react';
import {
  signInAnonymously,
  createUserWithEmailAndPassword,
} from 'firebase/auth';

import InputField from '../components/InputField';
import NeonButton from '../components/NeonButton';
import FormShell from '../components/FormShell';
import MotionView from '../components/MotionView';
import DataRain from '../components/DataRain';
import BackgroundPulse from '../components/BackgroundPulse';
import useResponsive from '../components/useResponsive';
import Loader from '../components/Loader';
import { useAppAlert } from '../components/AppAlertProvider';
import { auth } from '../../../src/firebase';
import { Colors, Fonts, Spacing } from '../styles/theme';

export default function RegisterScreen({ onSuccess, onLogin, loading }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const { contentStyle } = useResponsive();
  const { showAlert } = useAppAlert();

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  const pulseBorder = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(90, 220, 255, 0.4)', 'rgba(157, 0, 255, 0.75)'],
  });
  const pulseShadow = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.2, 0.4],
  });

  const handleEmailRegister = async () => {
    if (!email.trim() || !password.trim()) {
      showAlert('Register Failed', 'Enter email and password.');
      return;
    }
    setBusy(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const token = await result.user.getIdToken();
      onSuccess?.({ user: result.user, token });
    } catch (error) {
      showAlert('Register Failed', error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAnonymous = async () => {
    setBusy(true);
    try {
      const result = await signInAnonymously(auth);
      const token = await result.user.getIdToken();
      onSuccess?.({ user: result.user, token });
    } catch (error) {
      showAlert('Anonymous Login Failed', error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <BackgroundPulse />
      <DataRain />
      <ScrollView
        style={[styles.container, styles.scroll]}
        contentContainerStyle={[styles.content, contentStyle]}
        keyboardShouldPersistTaps="handled">
        <View style={styles.gridGlow} />
        <MotionView delay={40}>
          <View style={styles.titleBlock}>
            <Text style={styles.techTitle}>Create Account</Text>
            <Text style={styles.techSubtitle}>Join the developer grid</Text>
          </View>
          <FormShell
            subtitle=""
            minHeight={520}
            panelStyle={{ borderColor: pulseBorder, shadowOpacity: pulseShadow }}>
            {loading || busy ? <Loader /> : null}
            <InputField
              label="Handle"
              placeholder="neo_stack"
              value={username}
              onChangeText={setUsername}
            />
            <InputField
              label="Email"
              placeholder="you@hackahub.dev"
              value={email}
              onChangeText={setEmail}
            />
            <InputField
              label="Password"
              placeholder="Create a secure key"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <NeonButton label="Register" onPress={handleEmailRegister} />
            <NeonButton
              label="Continue as Guest"
              onPress={handleAnonymous}
              disabled={busy || loading}
            />
            <Pressable onPress={onLogin}>
              <Text style={styles.secondaryLink}>Already have an account? Sign in</Text>
            </Pressable>
          </FormShell>
        </MotionView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    backgroundColor: 'transparent',
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    justifyContent: 'center',
    flexGrow: 1,
  },
  gridGlow: {
    position: 'absolute',
    top: -20,
    right: -10,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: Colors.panelGlow,
    opacity: 0.18,
  },
  titleBlock: {
    marginBottom: Spacing.md,
    gap: 6,
  },
  techTitle: {
    color: Colors.secondary,
    fontSize: 24,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 2,
    textShadowColor: Colors.panelAccent,
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 12,
  },
  techSubtitle: {
    color: Colors.panelAccent,
    fontSize: 12,
    fontFamily: Fonts.display,
    letterSpacing: 1,
  },
  secondaryLink: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
});
