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
import { signInAnonymously, signInWithEmailAndPassword } from 'firebase/auth';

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

export default function LoginScreen({ onForgot, onRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const { contentStyle } = useResponsive();
  const { showAlert } = useAppAlert();

  /* 🔁 Visual pulse */
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 1800, useNativeDriver: false }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 1800, useNativeDriver: false }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const pulseBorder = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(90,220,255,0.4)', 'rgba(157,0,255,0.75)'],
  });

  const pulseShadow = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.2, 0.4],
  });

  /* 🔐 Email login */
  const handleEmailLogin = async () => {
    if (!email || !password) {
      showAlert('Login Failed', 'Enter email and password.');
      return;
    }

    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      showAlert('Login Failed', err.message);
    } finally {
      setBusy(false);
    }
  };

  /* 👤 Anonymous login */
  const handleAnonymous = async () => {
    setBusy(true);
    try {
      await signInAnonymously(auth);
    } catch (err) {
      showAlert('Guest Login Failed', err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <BackgroundPulse />
      <DataRain />

      <ScrollView
        contentContainerStyle={[styles.content, contentStyle]}
        keyboardShouldPersistTaps="handled"
      >
        <MotionView delay={40}>
          <View style={styles.titleBlock}>
            <Text style={styles.techTitle}>Welcome Back</Text>
            <Text style={styles.techSubtitle}>Access the analytics grid</Text>
          </View>

          <FormShell panelStyle={{ borderColor: pulseBorder, shadowOpacity: pulseShadow }}>
            {busy && <Loader />}

            <InputField
              label="Account"
              placeholder="you@hackahub.dev"
              value={email}
              onChangeText={setEmail}
            />
            <InputField
              label="Password"
              placeholder="Enter secure key"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <NeonButton label="Login" onPress={handleEmailLogin} />
            <NeonButton label="Continue as Guest" onPress={handleAnonymous} disabled={busy} />

            <Pressable onPress={onForgot}>
              <Text style={styles.link}>Forgot password?</Text>
            </Pressable>
            <Pressable onPress={onRegister}>
              <Text style={styles.secondaryLink}>Need an account? Register</Text>
            </Pressable>
          </FormShell>
        </MotionView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, justifyContent: 'center', flexGrow: 1 },
  titleBlock: { marginBottom: Spacing.md, gap: 6 },
  techTitle: { color: Colors.secondary, fontSize: 24, fontFamily: Fonts.title },
  techSubtitle: { color: Colors.panelAccent, fontSize: 12, fontFamily: Fonts.display },
  link: { color: Colors.panelAccent, fontSize: 12 },
  secondaryLink: { color: Colors.textSecondary, fontSize: 12 },
});
