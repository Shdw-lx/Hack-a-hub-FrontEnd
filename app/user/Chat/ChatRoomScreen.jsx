import {
  Keyboard,
  KeyboardAvoidingView,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';

import AttachmentMenu from '../components/AttachmentMenu';
import ChatBubble from '../components/ChatBubble';
import BackgroundPulse from '../components/BackgroundPulse';
import BackNavigator from '../components/BackNavigator';
import MotionView from '../components/MotionView';
import TypingIndicator from '../components/TypingIndicator';
import useResponsive from '../components/useResponsive';
import Loader from '../components/Loader';
import { useAppAlert } from '../components/AppAlertProvider';
import ScreenTour from '../components/ScreenTour';
import { getMessages, markMessagesRead, sendMessage } from '../../../src/api/chat';
import { uploadImage } from '../../../src/api/upload';
import { sendPushToUser } from '../../../src/api/push';
import { useAuth } from '../state/AuthContext';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

const fallbackAvatar = require('../../../assets/images/hackahublogo.png');

export default function ChatRoomScreen({
  onBack,
  onStartCall,
  onStartVideo,
  receiver,
  pinned,
  route,
  navigation,
}) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [inputHeight, setInputHeight] = useState(40);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [showAttach, setShowAttach] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [query, setQuery] = useState('');
  const [isTyping] = useState(false);
  const isAndroid = Platform.OS === 'android';
  const tabBarHeight = 0;
  const keyboardOffset = Platform.OS === 'ios' ? 96 : 0;
  const keyboardLift = Math.max(0, keyboardHeight - tabBarHeight);
  const maxInputHeight = 140;
  const attachBottom = keyboardLift + 84;
  const { contentStyle } = useResponsive();
  const { token, user, profile } = useAuth();
  const { showAlert } = useAppAlert();
  const scrollRef = useRef(null);
  const chatId = route?.params?.chatId;
  const resolvedReceiver = route?.params?.receiver ?? receiver ?? {
    name: 'New Chat',
    status: 'No messages yet',
    avatar: fallbackAvatar,
  };
  const avatarSource = resolvedReceiver.avatar
    ? typeof resolvedReceiver.avatar === 'string'
      ? { uri: resolvedReceiver.avatar }
      : resolvedReceiver.avatar
    : fallbackAvatar;
  const resolvedMessages = Array.isArray(messages) ? messages : [];
  const hasMessages = resolvedMessages.length > 0;
  const pinnedText = typeof pinned === 'string' && pinned.trim().length > 0 ? pinned : null;

  const filteredMessages = useMemo(() => {
    if (!query.trim()) {
      return resolvedMessages;
    }
    const term = query.toLowerCase();
    return resolvedMessages.filter((item) => (item.text ?? '').toLowerCase().includes(term));
  }, [query, resolvedMessages]);

  useEffect(() => {
    if (!scrollRef.current || !resolvedMessages.length) {
      return;
    }
    const timer = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
    return () => clearTimeout(timer);
  }, [resolvedMessages.length]);

  useEffect(() => {
    const showEvent = isAndroid ? 'keyboardDidShow' : 'keyboardWillShow';
    const hideEvent = isAndroid ? 'keyboardDidHide' : 'keyboardWillHide';
    const show = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates?.height ?? 0);
    });
    const hide = Keyboard.addListener(hideEvent, () => setKeyboardHeight(0));

    return () => {
      show.remove();
      hide.remove();
    };
  }, [isAndroid]);

  const fetchMessages = useCallback(async ({ silent } = {}) => {
    if (!token || !chatId) {
      return;
    }
    if (!silent) {
      setLoading(true);
    }
    try {
      const data = await getMessages(token, chatId);
      const items = Array.isArray(data) ? data : data?.data ?? [];
      setMessages(normalizeMessages(items, user?.uid));
    } catch (error) {
      if (!silent) {
        showAlert('Messages Load Failed', error.message);
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [chatId, token, user?.uid]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const poll = async () => {
        if (!active) {
          return;
        }
        await fetchMessages({ silent: true });
      };
      fetchMessages();
      markMessagesRead(token, chatId).catch(() => {});
      const interval = setInterval(poll, 2500);
      return () => {
        active = false;
        clearInterval(interval);
      };
    }, [fetchMessages, token, chatId])
  );

  const handleSend = async () => {
    const text = message.trim();
    if (!text || !token || !chatId || sending) {
      return;
    }

    const optimistic = {
      id: `optimistic-${Date.now()}`,
      text,
      from: 'user',
      type: 'text',
      createdAt: Date.now(),
      optimistic: true,
    };
    setMessages((prev) => [...prev, optimistic]);
    setMessage('');
    setSending(true);

    try {
      const saved = await sendMessage(token, chatId, text);
      const normalized = normalizeMessage(saved?.data ?? saved, user?.uid);
      setMessages((prev) =>
        prev.map((item) => (item.id === optimistic.id ? normalized : item))
      );
      if (resolvedReceiver?.uid && resolvedReceiver.uid !== user?.uid) {
        const senderName = profile?.username ?? user?.displayName ?? 'Hack-a-hub';
        await sendPushToUser(token, {
          toUid: resolvedReceiver.uid,
          title: `Message from ${senderName}`,
          body: text,
          data: { chatId },
        });
      }
    } catch (error) {
      setMessages((prev) => prev.filter((item) => item.id !== optimistic.id));
      showAlert('Send Failed', error.message);
    } finally {
      setSending(false);
    }
  };

  const handlePickImage = async () => {
    try {
      if (!token || !chatId) {
        showAlert('Upload Failed', 'Missing chat session.');
        return;
      }
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          showAlert('Permission Needed', 'Allow photo access to send images.');
          return;
        }
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.55,
        allowsEditing: true,
        base64: Platform.OS === 'web',
      });
      if (result.canceled || !result.assets?.length) {
        return;
      }
      const asset = result.assets[0];
      const mimeType = asset.mimeType || inferMimeType(asset.uri) || 'image/jpeg';
      const base64 =
        asset.base64 ||
        (Platform.OS !== 'web' && asset.uri
          ? await FileSystem.readAsStringAsync(asset.uri, {
              encoding: 'base64',
            })
          : null);
      const dataUrl = base64 ? `data:${mimeType};base64,${base64}` : null;
      if (!dataUrl) {
        showAlert('Upload Failed', 'Unable to read image data.');
        return;
      }

      setSending(true);
      setUploadProgress(0);
      const upload = await uploadImage(token, dataUrl, {
        onProgress: (value) => setUploadProgress(value),
      });
      const url = upload?.url ?? upload?.secure_url ?? '';
      if (!url) {
        throw new Error('Upload failed.');
      }
      const saved = await sendMessage(token, chatId, url);
      const normalized = normalizeMessage(saved?.data ?? saved, user?.uid);
      setMessages((prev) => [...prev, normalized]);
    } catch (error) {
      showAlert('Upload Failed', error?.message ?? 'Upload failed.');
    } finally {
      setUploadProgress(0);
      setSending(false);
    }
  };

  return (
    <View style={styles.container}>
      <BackgroundPulse />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={keyboardOffset}>
        <View style={[styles.container, isAndroid && { paddingBottom: keyboardLift }]}>
          <MotionView delay={40}>
            <View style={styles.headerWrap}>
              <View style={styles.headerPanel}>
                <View style={styles.headerGlow} />
                <View style={styles.headerGrid} />
                <Pressable style={styles.backButton} onPress={onBack}>
                  <MaterialIcons name="arrow-back" size={18} color={Colors.panelAccent} />
                </Pressable>
                <Pressable
                  style={styles.headerLeft}
                  onPress={() => {
                    if (resolvedReceiver?.uid) {
                      navigation?.navigate?.('UserProfile', { uid: resolvedReceiver.uid });
                    }
                  }}>
                  <Image source={avatarSource} style={styles.avatar} />
                  <View>
                    <Text style={styles.title}>{resolvedReceiver.name}</Text>
                    <Text style={styles.subtitle}>{resolvedReceiver.status}</Text>
                  </View>
                </Pressable>
                <View style={styles.headerActions}>
                  <Pressable style={styles.actionButton} onPress={() => onStartCall?.('audio')}>
                    <MaterialIcons name="call" size={18} color={Colors.panelAccent} />
                  </Pressable>
                  <Pressable style={styles.actionButton} onPress={() => onStartVideo?.('video')}>
                    <MaterialIcons name="videocam" size={18} color={Colors.panelAccent} />
                  </Pressable>
                  <Pressable style={styles.actionButton} onPress={() => setShowSearch((prev) => !prev)}>
                    <MaterialIcons name="search" size={18} color={Colors.panelAccent} />
                  </Pressable>
                </View>
                <View style={styles.headerAccent} />
              </View>
            </View>
          </MotionView>
          <ScrollView
            ref={scrollRef}
            style={styles.scroll}
            contentContainerStyle={[styles.content, contentStyle]}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => {
              scrollRef.current?.scrollToEnd({ animated: true });
            }}>
            {loading ? <Loader /> : null}
            {showSearch ? (
              <MotionView delay={80}>
                <View style={styles.searchBar}>
                  <MaterialIcons name="search" size={16} color={Colors.textSecondary} />
                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search in chat"
                    placeholderTextColor={Colors.textSecondary}
                    style={styles.searchInput}
                  />
                </View>
              </MotionView>
            ) : null}
            {pinnedText ? (
              <MotionView delay={100}>
                <View style={styles.pinnedCard}>
                  <MaterialIcons name="push-pin" size={16} color={Colors.panelAccent} />
                  <Text style={styles.pinnedText}>{pinnedText}</Text>
                </View>
              </MotionView>
            ) : null}
            {hasMessages ? (
              filteredMessages.length ? (
                filteredMessages.map((item, index) => (
                  <MotionView key={item.id} delay={120 + index * 50}>
                    <ChatBubble
                      from={item.from}
                      text={item.text}
                      type={item.type}
                      duration={item.duration}
                    />
                  </MotionView>
                ))
              ) : (
                <MotionView delay={120}>
                  <View style={styles.emptyCard}>
                    <Text style={styles.emptyTitle}>No matches</Text>
                    <Text style={styles.emptyText}>Try a different search term.</Text>
                  </View>
                </MotionView>
              )
            ) : (
              <MotionView delay={120}>
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyTitle}>No messages yet</Text>
                  <Text style={styles.emptyText}>
                    Start the conversation to see messages appear here.
                  </Text>
                </View>
              </MotionView>
            )}
            {isTyping ? (
              <MotionView delay={120 + filteredMessages.length * 50}>
                <TypingIndicator />
              </MotionView>
            ) : null}
          </ScrollView>
          <AttachmentMenu
            visible={showAttach}
            bottomOffset={attachBottom}
            onClose={() => setShowAttach(false)}
            onPickImage={async () => {
              setShowAttach(false);
              await handlePickImage();
            }}
          />
          <View style={styles.inputBar}>
            <Pressable
              style={styles.attachButton}
              onPress={() => setShowAttach(true)}>
              <MaterialIcons name="add" size={20} color={Colors.panelAccent} />
            </Pressable>
            {message.trim().length === 0 ? (
              <Pressable style={styles.attachButton}>
                <MaterialIcons name="mic" size={20} color={Colors.panelAccent} />
              </Pressable>
            ) : null}
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Type a message"
              placeholderTextColor={Colors.textSecondary}
              style={[styles.input, { height: Math.min(inputHeight, maxInputHeight) }]}
              multiline
              textAlignVertical="top"
              onContentSizeChange={(event) =>
                setInputHeight(Math.max(40, event.nativeEvent.contentSize.height))
              }
              onKeyPress={({ nativeEvent }) => {
                if (Platform.OS === 'web' && nativeEvent.key === 'Enter' && nativeEvent.ctrlKey) {
                  handleSend();
                }
              }}
            />
            <Pressable
              style={styles.sendButton}
              onPress={handleSend}
              disabled={sending || message.trim().length === 0}>
              <Text style={styles.sendText}>
                {sending && uploadProgress > 0 ? `Uploading ${uploadProgress}%` : sending ? 'Sending' : 'Send'}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
      <ScreenTour
        screenKey="ChatRoom"
        title="Chat Room Tour"
        items={[
          { icon: 'add', title: 'Attachments', text: 'Use + to upload an image into the chat.' },
          { icon: 'search', title: 'Search', text: 'Toggle search to filter messages in this room.' },
          { icon: 'person', title: 'Profile', text: 'Tap the header to view the user profile.' },
        ]}
      />
    </View>
  );
}

function normalizeMessages(items = [], currentUid) {
  const normalized = items.map((item) => normalizeMessage(item, currentUid));
  return normalized.sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
}

function normalizeMessage(raw = {}, currentUid) {
  const senderId = raw.senderUid ?? raw.senderId ?? raw.sender?.uid ?? raw.userId ?? raw.uid;
  const createdAtRaw = raw.createdAt ?? raw.time ?? raw.timestamp;
  const createdAtMs = typeof createdAtRaw === 'object' && createdAtRaw !== null
    ? (createdAtRaw.seconds ? createdAtRaw.seconds * 1000 : Date.now())
    : createdAtRaw
    ? new Date(createdAtRaw).getTime()
    : Date.now();
  const from = senderId && currentUid && senderId === currentUid ? 'user' : 'assistant';
  return {
    id: raw.id ?? raw._id ?? raw.messageId ?? `${senderId}-${raw.createdAt ?? Date.now()}`,
    text: raw.text ?? raw.content ?? '',
    from,
    type: raw.type ?? 'text',
    duration: raw.duration ?? '0:14',
    createdAt: createdAtMs,
  };
}

function inferMimeType(uri = '') {
  const lower = uri.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.heic')) return 'image/heic';
  if (lower.endsWith('.heif')) return 'image/heif';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl + 40,
    flexGrow: 1,
  },
  headerPanel: {
    backgroundColor: 'rgba(10, 18, 26, 0.86)',
    borderRadius: 0,
    borderWidth: 1.5,
    borderColor: Colors.panelAccent,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    width: '100%',
    marginBottom: Spacing.md,
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 6,
    overflow: 'hidden',
  },
  headerWrap: {
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  backButton: {
    width: 28,
    height: 28,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.6)',
  },
  headerGlow: {
    position: 'absolute',
    top: -20,
    right: -10,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.panelGlow,
    opacity: 0.35,
  },
  headerGrid: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.08)',
    opacity: 0.5,
  },
  headerAccent: {
    position: 'absolute',
    left: 16,
    right: 16,
    top: 10,
    height: 2,
    borderRadius: 2,
    backgroundColor: Colors.panelAccent,
    opacity: 0.35,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  actionButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.6)',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.panelAccent,
  },
  title: {
    color: Colors.secondary,
    fontSize: 16,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    textShadowColor: Colors.panelAccent,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontFamily: Fonts.body,
  },
  pinnedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 18, 26, 0.85)',
    marginBottom: Spacing.sm,
  },
  pinnedText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  emptyCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.8)',
    padding: Spacing.xl,
    gap: Spacing.sm,
    alignItems: 'center',
    marginTop: Spacing.sm,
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
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  attachButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.6)',
  },
  input: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.textPrimary,
    fontFamily: Fonts.body,
  },
  sendButton: {
    borderWidth: 1,
    borderColor: Colors.secondary,
    borderRadius: 12,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  sendText: {
    color: Colors.secondary,
    textTransform: 'uppercase',
    fontSize: 12,
    letterSpacing: 1,
    fontFamily: Fonts.display,
  },
});
