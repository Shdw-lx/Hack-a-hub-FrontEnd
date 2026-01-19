import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useState } from 'react';

import InputField from '../components/InputField';
import NeonButton from '../components/NeonButton';
import FormShell from '../components/FormShell';
import BackNavigator from '../components/BackNavigator';
import MotionView from '../components/MotionView';
import BackgroundPulse from '../components/BackgroundPulse';
import useResponsive from '../components/useResponsive';
import { Colors, Fonts, Spacing } from '../styles/theme';

export default function ForgotPasswordScreen({ onBack }) {
  const [email, setEmail] = useState('');
  const { contentStyle } = useResponsive();

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <BackNavigator onBack={onBack} style={styles.container}>
        <BackgroundPulse />
        <ScrollView
          style={styles.container}
          contentContainerStyle={[styles.content, contentStyle]}
          keyboardShouldPersistTaps="handled">
          <MotionView delay={40}>
            <View style={styles.titleBlock}>
              <Text style={styles.techTitle}>Reset Access</Text>
              <Text style={styles.techSubtitle}>Recover your credentials</Text>
            </View>
            <FormShell subtitle="" minHeight={420}>
              <InputField
                label="Email"
                placeholder="you@hackahub.dev"
                value={email}
                onChangeText={setEmail}
              />
              <NeonButton label="Send Reset Link" onPress={() => {}} />
              <Pressable onPress={onBack}>
                <Text style={styles.secondaryLink}>Back to login</Text>
              </Pressable>
            </FormShell>
          </MotionView>
        </ScrollView>
      </BackNavigator>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    justifyContent: 'center',
    flexGrow: 1,
  },
  secondaryLink: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  titleBlock: {
    marginBottom: Spacing.md,
    gap: 6,
  },
  techTitle: {
    color: Colors.secondary,
    fontSize: 22,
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
});
