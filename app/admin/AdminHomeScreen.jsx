import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import BackgroundPulse from '../user/components/BackgroundPulse';
import MotionView from '../user/components/MotionView';
import FormShell from '../user/components/FormShell';
import { useAppAlert } from '../user/components/AppAlertProvider';
import { getAppStateKey, setAppStateKey } from '../../src/storage/appStorage';
import { adminPing } from '../../src/api/admin';
import { Colors, Fonts, Radius, Spacing } from '../user/styles/theme';

export default function AdminHomeScreen({ navigation }) {
  const { showAlert } = useAppAlert();
  const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? '';
  const [adminOk, setAdminOk] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const token = await getAppStateKey('adminBasic', '');
      if (!token) {
        navigation?.replace?.('AdminGate');
        return;
      }
      try {
        await adminPing(token);
        if (mounted) setAdminOk(true);
      } catch {
        await setAppStateKey('adminBasic', '');
        navigation?.replace?.('AdminGate');
      }
    })();
    return () => {
      mounted = false;
    };
  }, [navigation]);

  const handleLogout = async () => {
    await setAppStateKey('adminBasic', '');
    showAlert('Logged out', 'Admin access cleared.', { type: 'success' });
    navigation?.replace?.('AdminGate');
  };

  return (
    <View style={styles.container}>
      <BackgroundPulse />
      <ScrollView contentContainerStyle={styles.content}>
        <MotionView delay={40}>
          <FormShell title="Admin Console" subtitle="Operations overview">
            <Text style={styles.meta}>API: {baseUrl || '(not set)'}</Text>
            <Text style={styles.meta}>status: {adminOk ? 'authorized' : 'checking…'}</Text>
            <View style={styles.grid}>
              <AdminTile
                icon="people"
                title="Users"
                subtitle="Search + inspect"
                onPress={() => navigation?.navigate?.('AdminUsers')}
              />
              <AdminTile
                icon="dynamic-feed"
                title="Posts"
                subtitle="Latest feed"
                onPress={() => navigation?.navigate?.('AdminPosts')}
              />
              <AdminTile
                icon="chat"
                title="Chats"
                subtitle="UID → conversations"
                onPress={() => navigation?.navigate?.('AdminChats')}
              />
              <AdminTile
                icon="logout"
                title="Exit"
                subtitle="Clear admin access"
                onPress={handleLogout}
              />
            </View>
          </FormShell>
        </MotionView>
      </ScrollView>
    </View>
  );
}

function AdminTile({ icon, title, subtitle, onPress }) {
  return (
    <Pressable style={styles.tile} onPress={onPress}>
      <View style={styles.tileIcon}>
        <MaterialIcons name={icon} size={20} color={Colors.panelAccent} />
      </View>
      <Text style={styles.tileTitle}>{title}</Text>
      <Text style={styles.tileSubtitle}>{subtitle}</Text>
    </Pressable>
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
  meta: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  tile: {
    width: 220,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.8)',
    padding: Spacing.lg,
    gap: 6,
  },
  tileIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.25)',
    backgroundColor: 'rgba(10, 26, 36, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTitle: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  tileSubtitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
});
