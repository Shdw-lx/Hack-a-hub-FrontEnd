import { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import BackgroundPulse from '../user/components/BackgroundPulse';
import MotionView from '../user/components/MotionView';
import FormShell from '../user/components/FormShell';
import Loader from '../user/components/Loader';
import { useAppAlert } from '../user/components/AppAlertProvider';
import { useAuth } from '../user/state/AuthContext';
import { getAppStateKey } from '../../src/storage/appStorage';
import { adminListPosts } from '../../src/api/admin';
import { Colors, Fonts, Radius, Spacing } from '../user/styles/theme';

export default function AdminPostsScreen({ navigation }) {
  const { token } = useAuth();
  const { showAlert } = useAppAlert();
  const [loading, setLoading] = useState(false);
  const [posts, setPosts] = useState([]);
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

  const fetchPosts = useCallback(async () => {
    if (!token || !basic) {
      showAlert('Auth Missing', 'Login first (app) and admin.', { type: 'error' });
      return;
    }
    setLoading(true);
    try {
      const data = await adminListPosts(basic);
      const items = Array.isArray(data) ? data : data?.data ?? [];
      setPosts(items);
    } catch (error) {
      showAlert('Posts Load Failed', error.message);
    } finally {
      setLoading(false);
    }
  }, [basic, showAlert, token]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  return (
    <View style={styles.container}>
      <BackgroundPulse />
      <ScrollView contentContainerStyle={styles.content}>
        <MotionView delay={40}>
          <FormShell title="Posts" subtitle="Latest feed snapshot">
            <View style={styles.toolbar}>
              <Pressable style={styles.toolBtn} onPress={fetchPosts}>
                <MaterialIcons name="refresh" size={18} color={Colors.panelAccent} />
                <Text style={styles.toolText}>Refresh</Text>
              </Pressable>
              <Pressable style={styles.toolBtnGhost} onPress={() => navigation?.goBack?.()}>
                <Text style={styles.toolGhostText}>Back</Text>
              </Pressable>
            </View>
            {loading ? <Loader /> : null}
          </FormShell>
        </MotionView>

        <View style={styles.list}>
          {posts.map((p) => (
            <View key={p.id ?? p._id ?? JSON.stringify(p)} style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.title} numberOfLines={1}>
                  {p.authorUsername ?? p.author ?? 'unknown'}
                </Text>
                <Text style={styles.meta}>{formatTime(p.createdAt)}</Text>
              </View>
              <Text style={styles.body} numberOfLines={4}>
                {String(p.text ?? '')}
              </Text>
              {p.imageURL ? (
                <Image source={{ uri: p.imageURL }} style={styles.image} resizeMode="cover" />
              ) : null}
              <Text style={styles.meta}>
                likes: {Array.isArray(p.likedBy) ? p.likedBy.length : p.likeCount ?? 0} · comments:{' '}
                {p.commentCount ?? 0}
              </Text>
            </View>
          ))}
          {!posts.length && !loading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No posts loaded.</Text>
            </View>
          ) : null}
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
  toolbar: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  toolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: 'rgba(10, 26, 36, 0.35)',
  },
  toolText: {
    color: Colors.panelAccent,
    fontSize: 12,
    fontFamily: Fonts.display,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  toolBtnGhost: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: 'rgba(10, 16, 24, 0.25)',
  },
  toolGhostText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.display,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  list: { gap: Spacing.sm },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.88)',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.sm },
  title: { flex: 1, color: Colors.secondary, fontFamily: Fonts.title, fontSize: 14 },
  meta: { color: Colors.textSecondary, fontFamily: Fonts.body, fontSize: 12 },
  body: { color: Colors.textSecondary, fontFamily: Fonts.body, fontSize: 12, lineHeight: 18 },
  image: { width: '100%', height: 180, borderRadius: Radius.md, backgroundColor: 'rgba(0,0,0,0.2)' },
  empty: { alignItems: 'center', padding: Spacing.lg },
  emptyText: { color: Colors.textSecondary, fontFamily: Fonts.body, fontSize: 12 },
});
