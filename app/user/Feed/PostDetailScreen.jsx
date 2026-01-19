import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import BackgroundPulse from '../components/BackgroundPulse';
import BackNavigator from '../components/BackNavigator';
import MotionView from '../components/MotionView';
import useResponsive from '../components/useResponsive';
import Loader from '../components/Loader';
import { useAppAlert } from '../components/AppAlertProvider';
import { addComment, getPostById, toggleLike } from '../../../src/api/posts';
import { useAuth } from '../state/AuthContext';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function PostDetailScreen({ onBack, postId, onComment, route }) {
  const { token, user, profile } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(false);
  const [thread, setThread] = useState([]);
  const lastCommentNonce = useRef(null);
  const { contentStyle } = useResponsive();
  const { showAlert } = useAppAlert();
  const hasPosts = Boolean(post);
  const resolvedPostId = postId ?? route?.params?.postId;
  const pendingComment = route?.params?.pendingComment;
  const commentNonce = route?.params?.commentNonce;

  const loadPost = useCallback(async () => {
    if (!token || !resolvedPostId) {
      return;
    }
    setLoading(true);
    try {
      const data = await getPostById(token, resolvedPostId);
      const normalized = normalizePostDetail(data, user, profile);
      setPost(normalized);
      setThread(normalized.thread);
    } catch (error) {
      showAlert('Post Load Failed', error.message);
    } finally {
      setLoading(false);
    }
  }, [token, resolvedPostId, user, profile]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  useFocusEffect(
    useCallback(() => {
      loadPost();
    }, [loadPost])
  );

  useEffect(() => {
    if (!commentNonce || commentNonce === lastCommentNonce.current) {
      return;
    }
    lastCommentNonce.current = commentNonce;
    if (!pendingComment || !resolvedPostId) {
      return;
    }
    const optimistic = normalizeComment({
      id: `optimistic-${commentNonce}`,
      text: pendingComment.text ?? pendingComment.content ?? '',
      author: pendingComment.author ?? 'You',
      handle: pendingComment.handle ?? '@you',
      time: 'now',
      optimistic: true,
    });
    setThread((prev) => [...prev, optimistic]);
    setPost((prev) =>
      prev ? { ...prev, comments: Math.max(0, prev.comments + 1) } : prev
    );

    if (!token) {
      return;
    }
    addComment(token, resolvedPostId, { text: optimistic.text })
      .then((saved) => {
        if (saved?.commentId) {
          setThread((prev) =>
            prev.map((comment) =>
              comment.id === optimistic.id ? { ...comment, id: saved.commentId } : comment
            )
          );
        }
      })
      .catch((error) => {
        setThread((prev) => prev.filter((comment) => comment.id !== optimistic.id));
        setPost((prev) =>
          prev ? { ...prev, comments: Math.max(0, prev.comments - 1) } : prev
        );
        showAlert('Comment Failed', error.message);
      });
  }, [commentNonce, pendingComment, resolvedPostId, token]);

  const handleToggleLike = async () => {
    if (!token || !post?.id) {
      return;
    }
    const previous = post;
    const liked = !post.liked;
    setPost({
      ...post,
      liked,
      likes: Math.max(0, post.likes + (liked ? 1 : -1)),
    });

    try {
      await toggleLike(token, post.id);
    } catch (error) {
      setPost(previous);
      showAlert('Like Failed', error.message);
    }
  };

  return (
    <BackNavigator onBack={onBack} title="Post Detail" style={styles.container}>
      <BackgroundPulse />
      <ScrollView style={styles.container} contentContainerStyle={[styles.content, contentStyle]}>
        {loading ? <Loader /> : null}
        {Platform.OS === 'android' ? (
          <MotionView delay={40}>
            <Text style={styles.title}>Post Detail</Text>
          </MotionView>
        ) : null}
        {hasPosts ? (
          <MotionView key={`${post.handle}-${post.time}`} delay={120}>
            <PostDetailCard
              post={post}H
              thread={thread}
              onComment={onComment}
              onToggleLike={handleToggleLike}
            />
          </MotionView>
        ) : (
          <MotionView delay={120}>
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No post selected</Text>
              <Text style={styles.emptyText}>
                Open a post from the feed to see details here.
              </Text>
            </View>
          </MotionView>
        )}
      </ScrollView>
    </BackNavigator>
  );
}

function PostDetailCard({ post, thread, onComment, onToggleLike }) {
  const isMedia = Boolean(post.image);
  const tags = Array.isArray(post.tags) ? post.tags : [];
  const comments = Array.isArray(thread) ? thread : [];

  return (
    <View style={[styles.card, isMedia ? styles.mediaCard : styles.textCard]}>
      <View style={styles.cardHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{post.authorInitial}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.author}>{post.author}</Text>
          <Text style={styles.handle}>
            {post.handle} · {post.time}
          </Text>
        </View>
      </View>
      {post.title && post.title !== post.content ? (
        <Text style={styles.titleText}>{post.title}</Text>
      ) : null}
      <Text style={styles.content}>{post.content}</Text>
      {isMedia ? (
        <View style={styles.mediaFrame}>
          <Image
            source={typeof post.image === 'string' ? { uri: post.image } : post.image}
            style={styles.mediaImage}
          />
          <View style={styles.mediaOverlay}>
            <Text style={styles.mediaOverlayText}>Captured in the build bay</Text>
          </View>
        </View>
      ) : null}
      {tags.length > 0 ? (
        <View style={styles.tagRow}>
          {tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      ) : null}
      <View style={styles.statsRow}>
        <Text style={styles.stat}>{post.likes} glows</Text>
        <Text style={styles.stat}>{post.comments} replies</Text>
        <Text style={styles.stat}>{post.boosts} boosts</Text>
      </View>
      <View style={styles.actionRow}>
        <Pressable style={styles.actionButton} onPress={onToggleLike}>
          <MaterialCommunityIcons name="rocket" size={18} color={Colors.panelAccent} />
        </Pressable>
        <Pressable style={styles.actionButton} onPress={() => onComment?.(post)}>
          <MaterialIcons name="chat-bubble-outline" size={16} color={Colors.panelAccent} />
        </Pressable>
        <Pressable style={styles.actionButton}>
          <MaterialCommunityIcons name="ufo" size={18} color={Colors.panelAccent} />
        </Pressable>
      </View>
      {comments.length > 0 ? (
        <View style={styles.thread}>
          <View style={styles.threadRail} />
          {comments.map((item) => (
            <View key={item.id} style={styles.threadItem}>
              <View style={styles.threadAvatar}>
                <Text style={styles.threadAvatarText}>{item.authorInitial}</Text>
              </View>
              <View style={styles.threadBody}>
                <Text style={styles.threadAuthor}>
                  {item.author}
                  <Text style={styles.threadHandle}> {item.handle}</Text>
                </Text>
                <Text style={styles.threadText}>{item.text}</Text>
                <Text style={styles.threadTime}>{item.time} ago</Text>
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function normalizePostDetail(raw = {}, currentUser, profile) {
  const authorUid = raw.authorUid ?? raw.uid ?? raw.authorId ?? null;
  const resolvedUsername =
    authorUid && currentUser?.uid && authorUid === currentUser.uid
      ? profile?.username
      : null;
  const author = resolvedUsername || raw.authorUsername || raw.author || 'dev';
  const handle = `@${author}`;
  const parsed = parsePostText(raw.text || '');
  const likedBy = Array.isArray(raw.likedBy) ? raw.likedBy : [];
  const likes = likedBy.length > 0 ? likedBy.length : Number(raw.likeCount ?? raw.likes ?? 0);
  const comments = Number(raw.commentCount ?? raw.comments ?? raw.thread?.length ?? 0);
  const boosts = Number(raw.boosts ?? raw.boostCount ?? 0);
  const thread = Array.isArray(raw.comments) ? raw.comments : raw.thread ?? [];

  return {
    id: raw.id ?? raw._id ?? raw.postId ?? raw.uid,
    authorUid,
    author,
    authorInitial: author?.[0] ?? '?',
    handle,
    time: formatTime(raw.createdAt ?? raw.time),
    content: parsed.text,
    tags: parsed.tags,
    likes,
    comments,
    boosts,
    image: raw.imageURL ?? raw.image ?? raw.media ?? null,
    liked: Boolean(
      raw.liked ?? raw.isLiked ?? raw.likedByMe ?? likedBy.includes(currentUser?.uid)
    ),
    thread: thread.map((item) => normalizeComment(item, currentUser, profile)),
  };
}

function normalizeComment(raw = {}, currentUser, profile) {
  const authorUid = raw.authorUid ?? raw.uid ?? raw.authorId ?? null;
  const resolvedUsername =
    authorUid && currentUser?.uid && authorUid === currentUser.uid
      ? profile?.username
      : null;
  const author = resolvedUsername || raw.authorUsername || raw.author || 'dev';
  const handle = `@${author}`;

  return {
    id: raw.id ?? raw._id ?? raw.commentId ?? raw.uid ?? `${handle}-${raw.time ?? 'now'}`,
    authorUid,
    author,
    authorInitial: author?.[0] ?? '?',
    handle,
    text: raw.text ?? raw.content ?? '',
    time: formatTime(raw.createdAt ?? raw.time),
    optimistic: Boolean(raw.optimistic),
  };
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
  const date = coerceDate(value);
  if (!date) {
    return 'now';
  }
  return formatRelativeTime(date);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xl + Spacing.md,
    gap: Spacing.xl,
  },
  title: {
    color: Colors.secondary,
    fontSize: 20,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    textShadowColor: Colors.panelAccent,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10,
  },
  card: {
    backgroundColor: 'rgba(10, 16, 24, 0.88)',
    borderRadius: Radius.lg + 2,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    padding: Spacing.xl,
    gap: Spacing.md,
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.18,
    shadowRadius: 12,
    marginHorizontal: Spacing.sm,
  },
  emptyCard: {
    borderRadius: Radius.lg + 2,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.8)',
    padding: Spacing.xl,
    gap: Spacing.sm,
    alignItems: 'center',
    marginHorizontal: Spacing.sm,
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
  mediaCard: {
    borderColor: 'rgba(90, 220, 255, 0.55)',
  },
  textCard: {
    borderColor: 'rgba(157, 0, 255, 0.45)',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.panelAccent,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.6)',
  },
  avatarText: {
    color: Colors.panelAccent,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Fonts.display,
  },
  headerText: {
    flex: 1,
  },
  author: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.body,
  },
  handle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  content: {
    color: Colors.textPrimary,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: Fonts.body,
  },
  titleText: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontFamily: Fonts.title,
  },
  mediaFrame: {
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.panelBorder,
  },
  mediaImage: {
    width: '100%',
    height: 200,
  },
  mediaOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: Spacing.sm,
    backgroundColor: 'rgba(10, 16, 24, 0.6)',
  },
  mediaOverlayText: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontFamily: Fonts.body,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  tag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceGlow,
  },
  tagText: {
    color: Colors.secondary,
    fontSize: 11,
    fontFamily: Fonts.display,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    color: Colors.textSecondary,
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    fontFamily: Fonts.display,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 26, 36, 0.5)',
  },
  thread: {
    position: 'relative',
    gap: Spacing.sm,
    paddingLeft: Spacing.sm,
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(90, 220, 255, 0.25)',
  },
  threadRail: {
    position: 'absolute',
    left: 4,
    top: 0,
    bottom: 0,
    width: 2,
    borderRadius: 2,
    backgroundColor: 'rgba(90, 220, 255, 0.18)',
  },
  threadItem: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  threadAvatar: {
    width: 28,
    height: 28,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.panelAccent,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.6)',
  },
  threadAvatarText: {
    color: Colors.panelAccent,
    fontSize: 12,
    fontWeight: '600',
  },
  threadBody: {
    flex: 1,
    gap: 2,
  },
  threadAuthor: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  threadHandle: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontFamily: Fonts.body,
  },
  threadText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  threadTime: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontFamily: Fonts.body,
  },
});

function coerceDate(value) {
  if (!value) {
    return null;
  }
  if (typeof value === 'object') {
    if (typeof value.toDate === 'function') {
      const date = value.toDate();
      return Number.isNaN(date.getTime()) ? null : date;
    }
    const seconds = value.seconds ?? value._seconds;
    if (typeof seconds === 'number') {
      const date = new Date(seconds * 1000);
      return Number.isNaN(date.getTime()) ? null : date;
    }
  }
  if (typeof value === 'number') {
    const ms = value > 1e12 ? value : value * 1000;
    const date = new Date(ms);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatRelativeTime(date) {
  const now = Date.now();
  const diffMs = now - date.getTime();
  if (diffMs <= 0) {
    return 'now';
  }
  const seconds = Math.floor(diffMs / 1000);
  if (seconds < 60) {
    return 'now';
  }
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h`;
  }
  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days}d`;
  }
  const weeks = Math.floor(days / 7);
  if (weeks < 5) {
    return `${weeks}w`;
  }
  const months = Math.floor(days / 30);
  if (months < 12) {
    return `${months}mo`;
  }
  const years = Math.floor(days / 365);
  return `${years}y`;
}
