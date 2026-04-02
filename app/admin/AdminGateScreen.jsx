import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import BackgroundPulse from '../user/components/BackgroundPulse';
import MotionView from '../user/components/MotionView';
import FormShell from '../user/components/FormShell';
import NeonButton from '../user/components/NeonButton';
import { useAppAlert } from '../user/components/AppAlertProvider';
import { getAppStateKey, setAppStateKey } from '../../src/storage/appStorage';
import { adminPing } from '../../src/api/admin';
import { Colors, Fonts, Radius, Spacing } from '../user/styles/theme';

export default function AdminGateScreen({ navigation, forceMessage, readOnly }) {
  const { showAlert } = useAppAlert();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const token = await getAppStateKey('adminBasic', '');
      if (!mounted) return;
      if (token && Platform.OS === 'web') {
        try {
          await adminPing(token);
          navigation?.replace?.('AdminHome');
          return;
        } catch {
          await setAppStateKey('adminBasic', '');
        }
      }
      setChecking(false);
    })();
    return () => {
      mounted = false;
    };
  }, [navigation]);

  const handleEnter = async () => {
    if (readOnly) {
      return;
    }
    if (!username.trim() || !password.trim()) {
      showAlert('Missing Fields', 'Enter username and password.', { type: 'error' });
      return;
    }
    try {
      const basic = btoaSafe(`${username.trim()}:${password}`);
      await adminPing(basic);
      await setAppStateKey('adminBasic', basic);
      navigation?.replace?.('AdminHome');
    } catch (error) {
      showAlert('Access Denied', error?.message ?? 'Invalid credentials.', { type: 'error' });
    }
  };

  return (
    <View style={styles.container}>
      <BackgroundPulse />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <MotionView delay={40}>
          <FormShell title="Admin Console" subtitle="Web-only operations panel">
            {forceMessage ? (
              <View style={styles.notice}>
                <Text style={styles.noticeText}>{forceMessage}</Text>
              </View>
            ) : null}
            {checking ? (
              <Text style={styles.hint}>Booting…</Text>
            ) : (
              <>
                <Text style={styles.hint}>
                  Enter admin credentials to continue.
                </Text>
                <View style={styles.inputShell}>
                  <TextInput
                    value={username}
                    onChangeText={setUsername}
                    placeholder="Username"
                    placeholderTextColor={Colors.textSecondary}
                    style={styles.input}
                    autoCapitalize="none"
                    editable={!readOnly}
                  />
                </View>
                <View style={styles.inputShell}>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Password"
                    placeholderTextColor={Colors.textSecondary}
                    style={styles.input}
                    autoCapitalize="none"
                    secureTextEntry
                    editable={!readOnly}
                  />
                </View>
                <NeonButton label="Enter" onPress={handleEnter} disabled={readOnly} />
                <Pressable
                  style={styles.back}
                  onPress={() => navigation?.getParent?.()?.goBack?.()}>
                  <Text style={styles.backText}>Back</Text>
                </Pressable>
              </>
            )}
          </FormShell>
        </MotionView>
      </ScrollView>
    </View>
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
    flexGrow: 1,
    justifyContent: 'center',
  },
  hint: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  inputShell: {
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: Colors.panel,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  input: {
    color: Colors.textPrimary,
    fontFamily: Fonts.body,
  },
  notice: {
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    backgroundColor: 'rgba(10, 16, 24, 0.4)',
  },
  noticeText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  back: {
    alignSelf: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  backText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.display,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});

function btoaSafe(value) {
  if (typeof btoa === 'function') {
    return btoa(value);
  }
  return Buffer.from(value, 'utf8').toString('base64');
}
