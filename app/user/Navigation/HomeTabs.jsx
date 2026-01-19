import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import FeedScreen from '../Feed/FeedScreen';
import PostDetailScreen from '../Feed/PostDetailScreen';
import CommentScreen from '../Feed/CommentScreen';
import CreatePostScreen from '../Feed/CreatePostScreen';
import SearchScreen from '../Feed/SearchScreen';
import ChatListScreen from '../Chat/ChatListScreen';
import ChatRoomScreen from '../Chat/ChatRoomScreen';
import NewChatScreen from '../Chat/NewChatScreen';
import CallScreen from '../Chat/CallScreen';
import CallHistoryScreen from '../Chat/CallHistoryScreen';
import AIScreen from '../AI Assistant/AIScreen';
import AILogScreen from '../AI Assistant/AILogScreen';
import ProfileScreen from '../Authentication & User profile/ProfileScreen';
import EditProfileScreen from '../Authentication & User profile/EditProfileScreen';
import TVReveal from '../components/TVReveal';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function HomeTabs({ onLogout }) {
  const [tab, setTab] = useState('feed');
  const [feedScreen, setFeedScreen] = useState('feed');
  const [commentPost, setCommentPost] = useState(null);
  const [feedSelectedPost, setFeedSelectedPost] = useState(null);
  const [chatScreen, setChatScreen] = useState('list');
  const [callMode, setCallMode] = useState('video');
  const [aiScreen, setAiScreen] = useState('chat');
  const [profileScreen, setProfileScreen] = useState('view');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createType, setCreateType] = useState('text');

  const content = useMemo(() => {
    if (tab === 'feed') {
      if (feedScreen === 'detail') {
        return (
          <PostDetailScreen
            onBack={() => setFeedScreen('feed')}
            post={feedSelectedPost}
            onComment={(post) => {
              setCommentPost(post ?? feedSelectedPost);
              setFeedScreen('comment');
            }}
          />
        );
      }
      if (feedScreen === 'comment') {
        return (
          <CommentScreen
            onBack={() => setFeedScreen('detail')}
            onSubmit={() => setFeedScreen('detail')}
            onSaveDraft={() => setFeedScreen('detail')}
            post={commentPost}
          />
        );
      }
      if (feedScreen === 'create') {
        return (
          <CreatePostScreen
            onBack={() => setFeedScreen('feed')}
            postType={createType}
          />
        );
      }
      if (feedScreen === 'search') {
        return <SearchScreen onBack={() => setFeedScreen('feed')} />;
      }
      return (
        <FeedScreen
          onOpenPost={(post) => {
            setFeedSelectedPost(post ?? null);
            setFeedScreen('detail');
          }}
          onComment={(post) => {
            setCommentPost(post);
            setFeedSelectedPost(post ?? null);
            setFeedScreen('comment');
          }}
          onSearch={() => setFeedScreen('search')}
        />
      );
    }

    if (tab === 'chat') {
      if (chatScreen === 'call') {
        return <CallScreen onBack={() => setChatScreen('room')} mode={callMode} />;
      }
      if (chatScreen === 'history') {
        return <CallHistoryScreen onBack={() => setChatScreen('list')} />;
      }
      if (chatScreen === 'room') {
        return (
          <ChatRoomScreen
            onBack={() => setChatScreen('list')}
            onStartCall={(mode) => {
              setCallMode(mode ?? 'audio');
              setChatScreen('call');
            }}
            onStartVideo={(mode) => {
              setCallMode(mode ?? 'video');
              setChatScreen('call');
            }}
          />
        );
      }
      if (chatScreen === 'new') {
        return <NewChatScreen onBack={() => setChatScreen('list')} />;
      }
      return (
        <ChatListScreen
          onOpenChat={() => setChatScreen('room')}
          onNewChat={() => setChatScreen('new')}
          onViewHistory={() => setChatScreen('history')}
        />
      );
    }

    if (tab === 'ai') {
      if (aiScreen === 'log') {
        return <AILogScreen onBack={() => setAiScreen('chat')} />;
      }
      return <AIScreen onViewLogs={() => setAiScreen('log')} />;
    }

    if (profileScreen === 'edit') {
      return (
        <EditProfileScreen
          onSave={() => setProfileScreen('view')}
          onCancel={() => setProfileScreen('view')}
        />
      );
    }

    return (
      <ProfileScreen
        onEditProfile={() => setProfileScreen('edit')}
        onLogout={onLogout}
      />
    );
  }, [
    tab,
    feedScreen,
    chatScreen,
    callMode,
    aiScreen,
    profileScreen,
    onLogout,
  ]);
  const hideTabBar = tab === 'chat' && chatScreen === 'call';

  return (
    <View style={styles.container}>
      <View style={styles.content}>{content}</View>
      {hideTabBar ? null : (
        <>
          <View style={styles.tabBar}>
            <Pressable
              onPress={() => setTab('feed')}
              style={[styles.tabButton, tab === 'feed' && styles.tabButtonActive]}>
              <MaterialIcons
                name="dynamic-feed"
                size={18}
                color={tab === 'feed' ? Colors.secondary : Colors.textSecondary}
              />
              <Text style={tab === 'feed' ? styles.tabTextActive : styles.tabText}>Feed</Text>
            </Pressable>
            <Pressable
              onPress={() => setTab('chat')}
              style={[styles.tabButton, tab === 'chat' && styles.tabButtonActive]}>
              <MaterialIcons
                name="chat-bubble-outline"
                size={18}
                color={tab === 'chat' ? Colors.secondary : Colors.textSecondary}
              />
              <Text style={tab === 'chat' ? styles.tabTextActive : styles.tabText}>Chat</Text>
            </Pressable>
            <Pressable style={styles.plusButton} onPress={() => setShowCreateModal(true)}>
              <MaterialIcons name="add" size={24} color={Colors.panelAccent} />
            </Pressable>
            <Pressable
              onPress={() => setTab('ai')}
              style={[styles.tabButton, tab === 'ai' && styles.tabButtonActive]}>
              <MaterialIcons
                name="auto-awesome"
                size={18}
                color={tab === 'ai' ? Colors.secondary : Colors.textSecondary}
              />
              <Text style={tab === 'ai' ? styles.tabTextActive : styles.tabText}>AI</Text>
            </Pressable>
            <Pressable
              onPress={() => setTab('profile')}
              style={[styles.tabButton, tab === 'profile' && styles.tabButtonActive]}>
              <MaterialIcons
                name="person-outline"
                size={18}
                color={tab === 'profile' ? Colors.secondary : Colors.textSecondary}
              />
              <Text style={tab === 'profile' ? styles.tabTextActive : styles.tabText}>
                Profile
              </Text>
            </Pressable>
          </View>
          <Modal
            visible={showCreateModal}
            transparent
            animationType="fade"
            presentationStyle="overFullScreen"
            statusBarTranslucent
            onRequestClose={() => setShowCreateModal(false)}>
            <Pressable
              style={styles.modalBackdrop}
              onPress={() => setShowCreateModal(false)}>
              <View style={styles.modalCardWrap}>
                <TVReveal>
                  <Pressable style={styles.modalCard} onPress={() => {}}>
                    <Text style={styles.modalTitle}>Create Post</Text>
                    <Text style={styles.modalSubtitle}>Choose a format</Text>
                    <View style={styles.modalRow}>
                      <Pressable
                        style={styles.modalButton}
                        onPress={() => {
                          setCreateType('text');
                          setShowCreateModal(false);
                          setTab('feed');
                          setFeedScreen('create');
                        }}>
                        <MaterialIcons name="text-fields" size={18} color={Colors.panelAccent} />
                        <Text style={styles.modalButtonText}>Text Post</Text>
                      </Pressable>
                      <Pressable
                        style={styles.modalButton}
                        onPress={() => {
                          setCreateType('media');
                          setShowCreateModal(false);
                          setTab('feed');
                          setFeedScreen('create');
                        }}>
                        <MaterialIcons name="image" size={18} color={Colors.panelAccent} />
                        <Text style={styles.modalButtonText}>Media Post</Text>
                      </Pressable>
                    </View>
                  </Pressable>
                </TVReveal>
              </View>
            </Pressable>
          </Modal>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
  },
  tabButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.sm,
    alignItems: 'center',
    gap: 4,
  },
  tabButtonActive: {
    backgroundColor: Colors.surfaceGlow,
  },
  tabText: {
    color: Colors.textSecondary,
    fontSize: 12,
    textTransform: 'uppercase',
    fontFamily: Fonts.display,
  },
  tabTextActive: {
    color: Colors.secondary,
    fontSize: 12,
    textTransform: 'uppercase',
    fontFamily: Fonts.display,
  },
  plusButton: {
    width: 48,
    height: 48,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.6)',
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 12, 0.6)',
  },
  modalCardWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    width: '100%',
    alignSelf: 'center',
    marginHorizontal: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(8, 20, 28, 0.96)',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  modalTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontFamily: Fonts.title,
  },
  modalSubtitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  modalRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  modalButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.2)',
    borderRadius: Radius.sm,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(10, 26, 36, 0.35)',
  },
  modalButtonText: {
    color: Colors.panelAccent,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
});
