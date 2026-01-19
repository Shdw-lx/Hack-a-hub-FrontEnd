import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useEffect, useMemo, useState } from 'react';

import InputField from '../components/InputField';
import PostCard from '../components/PostCard';
import FormShell from '../components/FormShell';
import BackNavigator from '../components/BackNavigator';
import MotionView from '../components/MotionView';
import BackgroundPulse from '../components/BackgroundPulse';
import useResponsive from '../components/useResponsive';
import Loader from '../components/Loader';
import { useAppAlert } from '../components/AppAlertProvider';
import { listPosts } from '../../../src/api/posts';
import { useAuth } from '../state/AuthContext';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function SearchScreen({ onBack }) {
  const [query, setQuery] = useState('');
  const { contentStyle } = useResponsive();
  const { showAlert } = useAppAlert();
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await listPosts(token);
        const items = Array.isArray(data) ? data : data?.data ?? [];
        if (mounted) {
          setPosts(items);
        }
      } catch (error) {
        if (mounted) {
          showAlert('Search Failed', error.message);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [token]);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) {
      return [];
    }
    return posts
      .map((post) => normalizePost(post))
      .filter((post) => matchesPost(post, term));
  }, [posts, query]);

  const hasResults = results.length > 0;
  const showEmpty = !loading && !hasResults;

  return (
    <BackNavigator onBack={onBack} style={styles.container}>
      <BackgroundPulse />
      <ScrollView style={styles.container} contentContainerStyle={[styles.content, contentStyle]}>
        <MotionView delay={40}>
          <FormShell title="Search" subtitle="Trace the network">
            <InputField
              label="Query"
              placeholder="Search posts, tags"
              value={query}
              onChangeText={setQuery}
            />
          </FormShell>
        </MotionView>
        {loading ? <Loader /> : null}
        {hasResults ? (
          results.map((post, index) => (
            <MotionView key={post.id} delay={120 + index * 70}>
              <PostCard {...post} />
            </MotionView>
          ))
        ) : showEmpty ? (
          <MotionView delay={120}>
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>
                {query.trim() ? 'No results' : 'Start typing'}
              </Text>
              <Text style={styles.emptyText}>
                {query.trim()
                  ? 'No posts match this query yet.'
                  : 'Search posts by title, tags, or author.'}
              </Text>
            </View>
          </MotionView>
        ) : null}
      </ScrollView>
    </BackNavigator>
  );
}

function normalizePost(raw = {}) {
  const author = raw.authorUsername || raw.author || 'dev';
  const parsed = parsePostText(raw.text || '');
  const tags = parsed.tags;
  const image = raw.imageURL ?? raw.image ?? raw.media ?? null;
  return {
    id: raw.id ?? raw._id ?? raw.postId ?? raw.uid ?? `${author}-${raw.createdAt ?? ''}`,
    author,
    time: formatTime(raw.createdAt ?? raw.time),
    content: parsed.text,
    tags,
    likes: Number(raw.likeCount ?? raw.likes ?? 0),
    comments: Number(raw.commentCount ?? raw.comments ?? 0),
    image: typeof image === 'string' ? { uri: image } : image,
    title: parsed.title,
    handle: `@${author}`,
  };
}

function matchesPost(post, term) {
  const haystack = [
    post.title,
    post.content,
    post.author,
    post.handle,
    ...(post.tags ?? []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return haystack.includes(term);
}

function parsePostText(text) {
  const raw = String(text ?? '');
  const lines = raw.split('\n');
  const title = lines[0]?.trim() || '';
  let body = lines.slice(1).join('\n').trim();
  const tagMatches = raw.match(/#([a-zA-Z0-9_-]+)/g) || [];
  const tags = tagMatches.map((tag) => tag.replace('#', '').toLowerCase());
  const cleanedBody = body.replace(/#([a-zA-Z0-9_-]+)/g, '').replace(/\s+/g, ' ').trim();
  return { title, text: cleanedBody || title, tags };
}

function formatTime(value) {
  if (!value) {
    return 'now';
  }
  if (typeof value === 'object' && typeof value.toDate === 'function') {
    const date = value.toDate();
    return Number.isNaN(date.getTime()) ? 'now' : date.toLocaleDateString();
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'now' : date.toLocaleDateString();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  emptyCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.8)',
    padding: Spacing.xl,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 12,
    textAlign: 'center',
    fontFamily: Fonts.body,
  },
});
