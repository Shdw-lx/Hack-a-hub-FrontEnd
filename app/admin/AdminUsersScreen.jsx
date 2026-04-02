import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import BackgroundPulse from '../user/components/BackgroundPulse';
import MotionView from '../user/components/MotionView';
import FormShell from '../user/components/FormShell';
import Loader from '../user/components/Loader';
import { useAppAlert } from '../user/components/AppAlertProvider';
import { useAuth } from '../user/state/AuthContext';
import { getAppStateKey } from '../../src/storage/appStorage';
import { adminGetUser, adminListUsers } from '../../src/api/admin';
import { Colors, Fonts, Radius, Spacing } from '../user/styles/theme';

export default function AdminUsersScreen({ navigation }) {
  const { token } = useAuth();
  const { showAlert } = useAppAlert();
  const [query, setQuery] = useState('');
  const [uid, setUid] = useState('');
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [basic, setBasic] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      const stored = await getAppStateKey('adminBasic', '');
      if (mounted) setBasic(stored || '');
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSearch = useCallback(async () => {
    if (!token || !basic) {
      showAlert('Auth Missing', 'Login first (app) and admin.', { type: 'error' });
      return;
    }
    if (!query.trim()) {
      showAlert('Search', 'Enter a username query.', { type: 'info' });
      return;
    }
    setLoading(true);
    try {
      const data = await adminListUsers(basic, query.trim());
      const items = Array.isArray(data) ? data : data?.data ?? [];
      setRows(items);
    } catch (error) {
      showAlert('Users Load Failed', error.message);
    } finally {
      setLoading(false);
    }
  }, [basic, query, showAlert, token]);

  const handleFetchUid = useCallback(async () => {
    if (!token || !basic) {
      showAlert('Auth Missing', 'Login first (app) and admin.', { type: 'error' });
      return;
    }
    if (!uid.trim()) {
      showAlert('Lookup', 'Enter a UID.', { type: 'info' });
      return;
    }
    setLoading(true);
    try {
      const data = await adminGetUser(basic, uid.trim());
      setRows([data]);
    } catch (error) {
      showAlert('User Load Failed', error.message);
    } finally {
      setLoading(false);
    }
  }, [basic, showAlert, token, uid]);

  return (
    <View style={styles.container}>
      <BackgroundPulse />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <MotionView delay={40}>
          <FormShell title="Users" subtitle="Search and inspect profiles">
            <View style={styles.row}>
              <View style={styles.inputShell}>
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search username (q=...)"
                  placeholderTextColor={Colors.textSecondary}
                  style={styles.input}
                  autoCapitalize="none"
                />
              </View>
              <Pressable style={styles.btn} onPress={handleSearch}>
                <MaterialIcons name="search" size={18} color={Colors.panelAccent} />
              </Pressable>
            </View>
            <View style={styles.row}>
              <View style={styles.inputShell}>
                <TextInput
                  value={uid}
                  onChangeText={setUid}
                  placeholder="Lookup by uid"
                  placeholderTextColor={Colors.textSecondary}
                  style={styles.input}
                  autoCapitalize="none"
                />
              </View>
              <Pressable style={styles.btn} onPress={handleFetchUid}>
                <MaterialIcons name="person-search" size={18} color={Colors.panelAccent} />
              </Pressable>
            </View>
            <Pressable style={styles.back} onPress={() => navigation?.goBack?.()}>
              <Text style={styles.backText}>Back</Text>
            </Pressable>
            {loading ? <Loader /> : null}
          </FormShell>
        </MotionView>

        <View style={styles.list}>
          {rows.map((u) => (
            <View key={u.uid ?? u.id ?? JSON.stringify(u)} style={styles.card}>
              <Text style={styles.title}>{u.username ?? '(no username)'}</Text>
              <Text style={styles.meta}>uid: {u.uid}</Text>
              {u.githubUsername ? <Text style={styles.meta}>github: @{u.githubUsername}</Text> : null}
              {u.bio ? <Text style={styles.body}>{u.bio}</Text> : null}
              {Array.isArray(u.stackConfirmed) && u.stackConfirmed.length ? (
                <Text style={styles.meta}>stack: {u.stackConfirmed.join(', ')}</Text>
              ) : null}
            </View>
          ))}
          {!rows.length && !loading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No results yet.</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, gap: Spacing.lg },
  row: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' },
  inputShell: {
    flex: 1,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: Colors.panel,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  input: { color: Colors.textPrimary, fontFamily: Fonts.body },
  btn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 26, 36, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  back: { alignSelf: 'flex-start', marginTop: Spacing.sm },
  backText: {
    color: Colors.textSecondary,
    fontFamily: Fonts.display,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontSize: 12,
  },
  list: { gap: Spacing.sm },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.88)',
    padding: Spacing.lg,
    gap: 4,
  },
  title: { color: Colors.secondary, fontFamily: Fonts.title, fontSize: 14, letterSpacing: 1 },
  meta: { color: Colors.textSecondary, fontFamily: Fonts.body, fontSize: 12 },
  body: { color: Colors.textSecondary, fontFamily: Fonts.body, fontSize: 12, marginTop: 4 },
  empty: { alignItems: 'center', padding: Spacing.lg },
  emptyText: { color: Colors.textSecondary, fontFamily: Fonts.body, fontSize: 12 },
});
