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
import { adminGetMessages, adminListConversations } from '../../src/api/admin';
import { Colors, Fonts, Radius, Spacing } from '../user/styles/theme';

export default function AdminChatsScreen({ navigation }) {
  const { token } = useAuth();
  const { showAlert } = useAppAlert();
  const [uid, setUid] = useState('');
  const [loading, setLoading] = useState(false);
  const [convos, setConvos] = useState([]);
  const [chatId, setChatId] = useState('');
  const [messages, setMessages] = useState([]);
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

  const fetchConvos = useCallback(async () => {
    if (!token || !basic) {
      showAlert('Auth Missing', 'Login first (app) and admin.', { type: 'error' });
      return;
    }
    if (!uid.trim()) {
      showAlert('Lookup', 'Enter a user uid.', { type: 'info' });
      return;
    }
    setLoading(true);
    try {
      const data = await adminListConversations(basic, uid.trim());
      const items = Array.isArray(data) ? data : data?.data ?? [];
      setConvos(items);
      setChatId('');
      setMessages([]);
    } catch (error) {
      showAlert('Chats Load Failed', error.message);
    } finally {
      setLoading(false);
    }
  }, [basic, showAlert, token, uid]);

  const fetchMsgs = useCallback(async (id) => {
    if (!token || !basic) return;
    setLoading(true);
    try {
      const data = await adminGetMessages(basic, id);
      const items = Array.isArray(data) ? data : data?.data ?? [];
      setChatId(id);
      setMessages(items.slice(-60));
    } catch (error) {
      showAlert('Messages Load Failed', error.message);
    } finally {
      setLoading(false);
    }
  }, [basic, showAlert, token]);

  return (
    <View style={styles.container}>
      <BackgroundPulse />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <MotionView delay={40}>
          <FormShell title="Chats" subtitle="Inspect conversations by uid">
            <View style={styles.row}>
              <View style={styles.inputShell}>
                <TextInput
                  value={uid}
                  onChangeText={setUid}
                  placeholder="User uid"
                  placeholderTextColor={Colors.textSecondary}
                  style={styles.input}
                  autoCapitalize="none"
                />
              </View>
              <Pressable style={styles.btn} onPress={fetchConvos}>
                <MaterialIcons name="search" size={18} color={Colors.panelAccent} />
              </Pressable>
            </View>
            <Pressable style={styles.back} onPress={() => navigation?.goBack?.()}>
              <Text style={styles.backText}>Back</Text>
            </Pressable>
            {loading ? <Loader /> : null}
          </FormShell>
        </MotionView>

        <View style={styles.grid}>
          <View style={styles.col}>
            <Text style={styles.section}>Conversations</Text>
            {convos.map((c) => (
              <Pressable
                key={c.id ?? c.chatId ?? JSON.stringify(c)}
                style={[styles.card, chatId === (c.id ?? c.chatId) && styles.cardActive]}
                onPress={() => fetchMsgs(c.id ?? c.chatId)}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {c.lastMessage ?? c.last ?? '(no last message)'}
                </Text>
                <Text style={styles.meta} numberOfLines={1}>
                  id: {c.id ?? c.chatId}
                </Text>
              </Pressable>
            ))}
            {!convos.length ? <Text style={styles.meta}>No conversations loaded.</Text> : null}
          </View>

          <View style={styles.col}>
            <Text style={styles.section}>Messages {chatId ? `(${chatId})` : ''}</Text>
            {messages.map((m) => (
              <View key={m.id ?? m._id ?? JSON.stringify(m)} style={styles.msg}>
                <Text style={styles.meta} numberOfLines={1}>
                  {m.senderUid ?? m.senderId ?? 'unknown'} · {formatTime(m.createdAt)}
                </Text>
                <Text style={styles.msgText}>{String(m.text ?? m.content ?? '')}</Text>
              </View>
            ))}
            {!messages.length ? <Text style={styles.meta}>Select a conversation.</Text> : null}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function formatTime(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString();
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
  },
  col: {
    flex: 1,
    minWidth: 320,
    gap: Spacing.sm,
  },
  section: {
    color: Colors.secondary,
    fontSize: 12,
    fontFamily: Fonts.display,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.88)',
    padding: Spacing.md,
    gap: 4,
  },
  cardActive: {
    borderColor: Colors.panelAccent,
  },
  cardTitle: { color: Colors.textPrimary, fontFamily: Fonts.body, fontSize: 12 },
  meta: { color: Colors.textSecondary, fontFamily: Fonts.body, fontSize: 11 },
  msg: {
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.12)',
    backgroundColor: 'rgba(10, 26, 36, 0.22)',
    padding: Spacing.sm,
    gap: 4,
  },
  msgText: { color: Colors.textPrimary, fontFamily: Fonts.body, fontSize: 12, lineHeight: 18 },
});
