import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import BackgroundPulse from '../components/BackgroundPulse';
import MotionView from '../components/MotionView';
import useResponsive from '../components/useResponsive';
import Loader from '../components/Loader';
import { useAppAlert } from '../components/AppAlertProvider';
import ScreenTour from '../components/ScreenTour';
import { listPosts, toggleLike } from '../../../src/api/posts';
import { startConversation } from '../../../src/api/chat';
import { useAuth } from '../state/AuthContext';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';
import { prefetchImages } from '../services/imageCache';

export default function FeedScreen({
  onOpenPost,
  onSearch,
  onComment,
  onOpenHackathons,
  onOpenTeams,
  posts = [],
  route,
  navigation,
}) {
  const [activeDiffuse, setActiveDiffuse] = useState(null);
  const [showDiffuse, setShowDiffuse] = useState(false);
  const [feedPosts, setFeedPosts] = useState(() => normalizePosts(posts));
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const { contentStyle } = useResponsive();
  const { token, user, profile } = useAuth();
  const { showAlert } = useAppAlert();
  const refreshToken = route?.params?.refreshToken;

  const handleDiffuse = (post) => {
    setActiveDiffuse(post);
    setShowDiffuse(true);
  };
  const hasPosts = Array.isArray(feedPosts) && feedPosts.length > 0;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1600,
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1600,
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  const fetchPosts = useCallback(async ({ isRefresh } = {}) => {
    if (!token) {
      return;
    }
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await listPosts(token);
      const items = Array.isArray(data) ? data : data?.data ?? [];
      setFeedPosts(normalizePosts(items, user, profile));
    } catch (error) {
      showAlert('Feed Load Failed', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, user?.uid]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  useFocusEffect(
    useCallback(() => {
      if (!token) {
        return;
      }
      fetchPosts({ isRefresh: true });
    }, [fetchPosts, token])
  );

  useEffect(() => {
    if (refreshToken) {
      fetchPosts({ isRefresh: true });
    }
  }, [refreshToken]);

  useEffect(() => {
    const imageUris = feedPosts
      .map((item) => item?.image)
      .filter((image) => typeof image === 'string');
    prefetchImages(imageUris);
  }, [feedPosts]);

  const handleToggleLike = async (postId) => {
    if (!token || !postId) {
      return;
    }

    let previous;
    setFeedPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) {
          return post;
        }
        previous = post;
        const liked = !post.liked;
        return {
          ...post,
          liked,
          likes: Math.max(0, post.likes + (liked ? 1 : -1)),
        };
      })
    );

    try {
      await toggleLike(token, postId);
    } catch (error) {
      if (previous) {
        setFeedPosts((prev) =>
          prev.map((post) => (post.id === postId ? previous : post))
        );
      }
      showAlert('Like Failed', error.message);
    }
  };

  const handleOpenAuthorChat = async (post) => {
    const authorUid = post?.authorUid;
    if (!token || !authorUid || authorUid === user?.uid) {
      return;
    }
    try {
      const data = await startConversation(token, authorUid);
      const chatId = data?.chatId ?? data?.id ?? data?.conversationId;
      if (!chatId) {
        throw new Error('Chat could not be opened.');
      }
      navigation?.navigate('ChatTab', {
        screen: 'ChatRoom',
        params: {
          chatId,
          receiver: { uid: authorUid, name: post.author },
        },
      });
    } catch (error) {
      showAlert('Chat Failed', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <BackgroundPulse />
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.screenContent, contentStyle]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchPosts({ isRefresh: true })}
          />
        }>
        {loading ? <Loader /> : null}
        <MotionView delay={40}>
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <Text style={styles.title}>Community Feed</Text>
              <View style={styles.actions}>
                <Pressable onPress={onSearch} style={styles.searchButton}>
                  <MaterialIcons name="search" size={24} color={Colors.panelAccent} />
                </Pressable>
              </View>
            </View>
            <Text style={styles.subtitle}>Signals, snapshots, and quickfire threads.</Text>
          </View>
        </MotionView>
        <View style={styles.list}>
          {hasPosts ? (
            feedPosts.map((post, index) => (
              <MotionView key={post.id ?? `post-${index}`} delay={120 + index * 70}>
                <FeedPost
                  post={post}
                  onOpenPost={onOpenPost}
                  onOpenAuthorChat={handleOpenAuthorChat}
                  onDiffuse={handleDiffuse}
                  onComment={onComment}
                  onToggleLike={handleToggleLike}
                  pulseAnim={pulseAnim}
                />
              </MotionView>
            ))
          ) : (
            <MotionView delay={120}>
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>No posts yet</Text>
                <Text style={styles.emptyText}>
                  Your feed will light up once new signals land.
                </Text>
              </View>
            </MotionView>
          )}
        </View>
      </ScrollView>
      <DiffuseMenu
        visible={showDiffuse}
        post={activeDiffuse}
        onClose={() => setShowDiffuse(false)}
      />
      <ScreenTour
        screenKey="Feed"
        title="Feed Tour"
        items={[
          { icon: 'search', title: 'Search', text: 'Find posts by title, content, tags, or author.' },
          { icon: 'rocket', title: 'Glows', text: 'Tap the rocket to glow/un-glow a post.' },
          { icon: 'chat-bubble-outline', title: 'Chat', text: 'Tap the author header to start a conversation.' },
        ]}
      />
    </View>
  );
}

function FeedPost({
  post,
  onOpenPost,
  onOpenAuthorChat,
  onDiffuse,
  onComment,
  onToggleLike,
  pulseAnim,
}) {
  const likePulse = useRef(new Animated.Value(1)).current;
  const pulseBorder = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(90, 220, 255, 0.45)', 'rgba(157, 0, 255, 0.7)'],
  });
  const pulseShadow = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.22, 0.45],
  });
  const handleLikePress = () => {
    Animated.sequence([
      Animated.timing(likePulse, {
        toValue: 1.2,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(likePulse, {
        toValue: 1,
        duration: 140,
        useNativeDriver: true,
      }),
    ]).start();
    onToggleLike?.(post.id);
  };

  return (
    <View style={styles.cardWrap}>
      <Animated.View
        style={[
          styles.card,
          post.image ? styles.mediaCard : styles.textCard,
          {
            borderColor: pulseBorder,
            shadowOpacity: pulseShadow,
          },
        ]}>
        <Pressable style={styles.cardHeader} onPress={() => onOpenAuthorChat?.(post)}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{post.authorInitial}</Text>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.author}>{post.author}</Text>
            <Text style={styles.handle}>
              {post.handle} · {post.time}
            </Text>
          </View>
          <View style={styles.typePill}>
            <Text style={styles.typeText}>{post.image ? 'MEDIA' : 'TEXT'}</Text>
          </View>
        </Pressable>
        <Pressable onPress={() => onOpenPost?.(post)} style={styles.postBody}>
          {post.title && post.title !== post.content ? (
            <Text style={styles.titleText} numberOfLines={2}>
              {post.title}
            </Text>
          ) : null}
          <Text style={styles.content} numberOfLines={post.image ? 4 : 6}>
            {post.content}
          </Text>
            {post.image ? (
              <View style={styles.mediaFrame}>
              <Image
                source={typeof post.image === 'string' ? { uri: post.image } : post.image}
                style={styles.mediaImage}
              />
              <View style={styles.mediaOverlay}>
                <Text style={styles.mediaOverlayText}>Swipe to frame details</Text>
              </View>
            </View>
            ) : null}
          {post.tags.length > 0 ? (
            <View style={styles.tagRow}>
              {post.tags.map((tag) => (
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
        </Pressable>
        <View style={styles.actionRow}>
          <Pressable style={styles.actionButton} onPress={handleLikePress}>
            <Animated.View style={{ transform: [{ scale: likePulse }] }}>
              <MaterialCommunityIcons name="rocket" size={18} color={Colors.panelAccent} />
            </Animated.View>
          </Pressable>
          <Pressable style={styles.actionButton} onPress={() => onComment?.(post)}>
            <MaterialIcons name="chat-bubble-outline" size={16} color={Colors.panelAccent} />
          </Pressable>
          <Pressable style={styles.actionButton} onPress={() => onDiffuse(post)}>
            <MaterialCommunityIcons name="ufo" size={18} color={Colors.panelAccent} />
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

function DiffuseMenu({ visible, onClose, post }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: visible ? 1 : 0,
      speed: 18,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  }, [anim, visible]);

  if (!visible) {
    return null;
  }

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={styles.menuBackdrop} onPress={onClose}>
        <Animated.View
          style={[
            styles.diffuseMenu,
            {
              opacity: anim,
              transform: [
                {
                  translateY: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [16, 0],
                  }),
                },
                {
                  scaleY: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.85, 1],
                  }),
                },
              ],
            },
          ]}>
          <View style={styles.diffuseHeader}>
            <Text style={styles.diffuseTitle}>Diffuse</Text>
            <Text style={styles.diffuseSubtitle}>
              {post ? `From ${post.handle}` : 'Pick a channel'}
            </Text>
          </View>
          <View style={styles.diffuseRow}>
            <Pressable style={styles.diffuseItem}>
              <MaterialIcons name="chat-bubble-outline" size={18} color={Colors.panelAccent} />
              <Text style={styles.diffuseLabel}>Chat</Text>
            </Pressable>
            <Pressable style={styles.diffuseItem}>
              <MaterialIcons name="smart-toy" size={18} color={Colors.panelAccent} />
              <Text style={styles.diffuseLabel}>AI Chat</Text>
            </Pressable>
            <Pressable style={styles.diffuseItem}>
              <MaterialIcons name="open-in-new" size={18} color={Colors.panelAccent} />
              <Text style={styles.diffuseLabel}>Other App</Text>
            </Pressable>
          </View>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

function normalizePosts(posts = [], currentUser, profile) {
  if (!Array.isArray(posts)) {
    return [];
  }
  return posts.map((post) => normalizePost(post, currentUser, profile));
}

function normalizePost(raw = {}, currentUser, profile) {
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
  const comments = Number(raw.commentCount ?? raw.comments ?? 0);
  const liked = currentUser?.uid ? likedBy.includes(currentUser.uid) : false;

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
    boosts: Number(raw.boosts ?? raw.boostCount ?? 0),
    image: raw.imageURL ?? raw.image ?? raw.media ?? null,
    liked,
    thread: Array.isArray(raw.comments) ? raw.comments : raw.thread ?? [],
    title: parsed.title,
  };
}

function formatTime(value) {
  const date = coerceDate(value);
  if (!date) {
    return 'now';
  }
  return formatRelativeTime(date);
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


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  screenContent: {
    padding: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xl + Spacing.md,
    gap: Spacing.xl,
  },
  header: {
    gap: Spacing.sm,
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
    marginHorizontal: Spacing.sm,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  title: {
    color: Colors.secondary,
    fontSize: 22,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    textShadowColor: Colors.panelAccent,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
    fontFamily: Fonts.body,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  searchButton: {
    padding: Spacing.sm,
  },
  list: {
    gap: Spacing.xl,
    paddingBottom: Spacing.xl,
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
  cardWrap: {
    borderRadius: Radius.lg,
    marginHorizontal: Spacing.sm,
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
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  postBody: {
    gap: Spacing.md,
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
  typePill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceGlow,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  typeText: {
    color: Colors.secondary,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontFamily: Fonts.display,
  },
  content: {
    color: Colors.textPrimary,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: Fonts.body,
  },
  titleText: {
    color: Colors.textPrimary,
    fontSize: 15,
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
    marginTop: 2,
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
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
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
  menuBackdrop: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  diffuseMenu: {
    width: '100%',
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(8, 20, 28, 0.95)',
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
  diffuseHeader: {
    marginBottom: Spacing.sm,
  },
  diffuseTitle: {
    color: Colors.textPrimary,
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    fontFamily: Fonts.display,
  },
  diffuseSubtitle: {
    color: Colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
    fontFamily: Fonts.body,
  },
  diffuseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  diffuseItem: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.2)',
    borderRadius: Radius.sm,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(10, 26, 36, 0.35)',
  },
  diffuseLabel: {
    color: Colors.panelAccent,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
});
