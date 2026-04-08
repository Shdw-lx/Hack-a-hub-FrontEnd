import {
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  Image,
  LayoutAnimation,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  View,
  useWindowDimensions,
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
import { deleteMessage, getMessages, markMessagesRead, sendMessage, updateMessage } from '../../../src/api/chat';
import { uploadImage } from '../../../src/api/upload';
import { sendPushToUser } from '../../../src/api/push';
import { useAuth } from '../state/AuthContext';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';
import { prefetchImages } from '../services/imageCache';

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
  const [replyTo, setReplyTo] = useState(null);
  const [query, setQuery] = useState('');
  const [isTyping] = useState(false);
  const [activeImageUrl, setActiveImageUrl] = useState(null);
  const [actionMessage, setActionMessage] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);
  const [reactionTarget, setReactionTarget] = useState(null);
  const isAndroid = Platform.OS === 'android';
  const { width } = useWindowDimensions();
  const showBack = Platform.OS === 'ios' || Platform.OS === 'web' || (!isAndroid && width >= 720);
  const tabBarHeight = 0;
  const keyboardOffset = Platform.OS === 'ios' ? 96 : 0;
  const keyboardLift = Math.max(0, keyboardHeight - tabBarHeight);
  const maxInputHeight = 140;
  const attachBottom = keyboardLift + 84;
  const { contentStyle } = useResponsive();
  const { token, user, profile } = useAuth();
  const { showAlert } = useAppAlert();
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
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

  const animateLayout = useCallback((duration = 180) => {
    LayoutAnimation.configureNext({
      duration,
      create: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },
      update: { type: LayoutAnimation.Types.easeInEaseOut },
      delete: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },
    });
  }, []);

  useEffect(() => {
    if (Platform.OS === 'android' && UIManager?.setLayoutAnimationEnabledExperimental) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);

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
    const messageImageUris = resolvedMessages
      .map((item) => (isLikelyImageUrl(item?.text) ? String(item.text).trim() : null))
      .filter(Boolean);
    const avatarUri =
      typeof resolvedReceiver?.avatar === 'string' ? resolvedReceiver.avatar : null;
    prefetchImages(avatarUri ? [avatarUri, ...messageImageUris] : messageImageUris);
  }, [resolvedMessages, resolvedReceiver?.avatar]);

  useEffect(() => {
    const showEvent = isAndroid ? 'keyboardDidShow' : 'keyboardWillShow';
    const hideEvent = isAndroid ? 'keyboardDidHide' : 'keyboardWillHide';
    const show = Keyboard.addListener(showEvent, (event) => {
      if (isAndroid) {
        animateLayout(180);
      } else if (event?.duration) {
        animateLayout(event.duration);
      }
      setKeyboardHeight(event.endCoordinates?.height ?? 0);
    });
    const hide = Keyboard.addListener(hideEvent, (event) => {
      if (isAndroid) {
        animateLayout(180);
      } else if (event?.duration) {
        animateLayout(event.duration);
      }
      setKeyboardHeight(0);
    });

    return () => {
      show.remove();
      hide.remove();
    };
  }, [animateLayout, isAndroid]);

  const handleToggleSearch = () => {
    animateLayout(180);
    setShowSearch((prev) => !prev);
  };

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
      if (token && chatId) {
        markMessagesRead(token, chatId).catch(() => {});
      }
      const interval = setInterval(poll, 2500);
      return () => {
        active = false;
        clearInterval(interval);
      };
    }, [fetchMessages, token, chatId])
  );

  const handleSend = async () => {
    const rawText = message.trim();
    if (!rawText || !token || !chatId || sending) {
      return;
    }

    if (editingMessage?.id) {
      const targetId = editingMessage.id;
      setMessage('');
      setEditingMessage(null);
      setSending(true);
      try {
        await updateMessage(token, chatId, targetId, rawText);
        setMessages((prev) =>
          prev.map((item) => (item.id === targetId ? { ...item, text: rawText, editedAt: Date.now() } : item))
        );
        showAlert('Edited', 'Message updated.', { type: 'success' });
      } catch (error) {
        showAlert('Edit Failed', error?.message ?? 'Please try again.');
      } finally {
        setSending(false);
      }
      return;
    }

    const replyPayload = replyTo;
    const text = replyPayload
      ? buildReplyMessage({
          replyTo: replyPayload,
          message: rawText,
          receiverName: resolvedReceiver?.name,
        })
      : rawText;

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
    setReplyTo(null);
    setSending(true);

    try {
      const saved = await sendMessage(token, chatId, text);
      const savedId = saved?.id ?? saved?.data?.id ?? saved?.messageId;
      setMessages((prev) =>
        prev.map((item) =>
          item.id === optimistic.id ? { ...item, id: savedId || item.id, optimistic: false } : item
        )
      );
      if (resolvedReceiver?.uid && resolvedReceiver.uid !== user?.uid) {
        const senderName = profile?.username ?? user?.displayName ?? 'Hack-a-hub';
        await sendPushToUser(token, {
          toUid: resolvedReceiver.uid,
          title: `Message from ${senderName}`,
          body: rawText,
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

  const openActions = (item) => {
    setActionMessage(item);
  };

  const closeActions = () => {
    setActionMessage(null);
  };

  const handleActionReply = () => {
    if (!actionMessage) return;
    animateLayout(180);
    setReplyTo({
      id: actionMessage.id,
      from: actionMessage.from,
      text: actionMessage.text,
      isImage: isLikelyImageUrl(actionMessage.text),
    });
    closeActions();
    setTimeout(() => inputRef.current?.focus?.(), 80);
  };

  const handleActionEdit = () => {
    if (!actionMessage) return;
    if (actionMessage.optimistic || String(actionMessage.id ?? '').startsWith('optimistic-')) {
      showAlert('Edit', 'Please wait for the message to finish sending.', { type: 'info' });
      closeActions();
      return;
    }
    if (isLikelyImageUrl(actionMessage.text)) {
      showAlert('Edit', 'Editing image messages is not supported yet.', { type: 'info' });
      closeActions();
      return;
    }
    animateLayout(180);
    setEditingMessage({ id: actionMessage.id });
    setMessage(String(actionMessage.text ?? ''));
    closeActions();
    setTimeout(() => inputRef.current?.focus?.(), 80);
  };

  const handleActionReact = () => {
    if (!actionMessage) return;
    setReactionTarget({ id: actionMessage.id, from: actionMessage.from });
    closeActions();
  };

  const handleActionDelete = () => {
    if (!actionMessage) return;
    const id = actionMessage.id;
    if (actionMessage.optimistic || String(id ?? '').startsWith('optimistic-')) {
      setMessages((prev) => prev.filter((msg) => msg.id !== id));
      showAlert('Deleted', 'Message removed locally.', { type: 'info' });
      closeActions();
      return;
    }
    if (!token || !chatId) {
      showAlert('Delete Failed', 'Missing chat session.', { type: 'error' });
      closeActions();
      return;
    }
    setSending(true);
    (async () => {
      try {
        await deleteMessage(token, chatId, id);
        setMessages((prev) => prev.filter((msg) => msg.id !== id));
        showAlert('Deleted', 'Message deleted.', { type: 'success' });
      } catch (error) {
        showAlert('Delete Failed', error?.message ?? 'Please try again.');
      } finally {
        setSending(false);
        closeActions();
      }
    })();
  };

  const applyReaction = (emoji) => {
    if (!reactionTarget?.id) {
      setReactionTarget(null);
      return;
    }
    const id = reactionTarget.id;
    setMessages((prev) =>
      prev.map((msg) => (msg.id === id ? { ...msg, reactions: emoji } : msg))
    );
    setReactionTarget(null);
  };

  const handleActionViewImage = () => {
    if (!actionMessage) return;
    const url = isLikelyImageUrl(actionMessage.text) ? String(actionMessage.text).trim() : null;
    if (url) {
      setActiveImageUrl(url);
    }
    closeActions();
  };

  const handleActionCopy = async () => {
    if (!actionMessage) return;
    const text = String(actionMessage.text ?? '');
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        showAlert('Copied', 'Message copied to clipboard.', { type: 'success' });
      } else {
        showAlert('Copy', 'Copy is not available on this platform yet.', { type: 'info' });
      }
    } catch (error) {
      showAlert('Copy Failed', error?.message ?? 'Please try again.');
    } finally {
      closeActions();
    }
  };

  const handleActionHideLocal = () => {
    if (!actionMessage) return;
    const id = actionMessage.id;
    setMessages((prev) => prev.filter((msg) => msg.id !== id));
    showAlert('Hidden', 'Message hidden locally (will reappear after refresh).', { type: 'info' });
    closeActions();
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
      const savedId = saved?.id ?? saved?.data?.id ?? saved?.messageId;
      setMessages((prev) => [
        ...prev,
        {
          id: savedId || `local-${Date.now()}`,
          text: url,
          from: 'user',
          type: 'text',
          createdAt: Date.now(),
        },
      ]);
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
                {showBack ? (
                  <Pressable style={styles.backButton} onPress={onBack}>
                    <MaterialIcons name="arrow-back" size={16} color={Colors.panelAccent} />
                  </Pressable>
                ) : null}
                <Pressable
                  style={styles.headerLeft}
                  onPress={() => {
                    if (resolvedReceiver?.uid) {
                      navigation?.navigate?.('UserProfile', { uid: resolvedReceiver.uid });
                    }
                  }}>
                  <Image source={avatarSource} style={styles.avatar} />
                  <View style={styles.headerText}>
                    <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
                      {resolvedReceiver.name}
                    </Text>
                    <Text style={styles.subtitle} numberOfLines={1} ellipsizeMode="tail">
                      {resolvedReceiver.status}
                    </Text>
                  </View>
                </Pressable>
                <View style={styles.headerActions}>
                  <Pressable style={styles.actionButton} onPress={() => onStartCall?.('audio')}>
                    <MaterialIcons name="call" size={18} color={Colors.panelAccent} />
                  </Pressable>
                  <Pressable style={styles.actionButton} onPress={() => onStartVideo?.('video')}>
                    <MaterialIcons name="videocam" size={18} color={Colors.panelAccent} />
                  </Pressable>
                  <Pressable style={styles.actionButton} onPress={handleToggleSearch}>
                    <MaterialIcons name="search" size={18} color={Colors.panelAccent} />
                  </Pressable>
                </View>
                <View style={styles.headerAccent} />
              </View>
            </View>
          </MotionView>
          {showSearch ? (
            <View style={[styles.searchWrap, contentStyle]}>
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
            </View>
          ) : null}
          <ScrollView
            ref={scrollRef}
            style={styles.scroll}
            contentContainerStyle={[styles.content, contentStyle]}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => {
              scrollRef.current?.scrollToEnd({ animated: true });
            }}>
            {loading ? <Loader /> : null}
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
                    <SwipeToReply
                      enabled={!sending}
                      onReply={() => {
                        animateLayout(180);
                        setReplyTo({
                          id: item.id,
                          from: item.from,
                          text: item.text,
                          isImage: isLikelyImageUrl(item.text),
                        });
                      }}>
                      <ChatBubble
                        from={item.from}
                        text={item.text}
                        type={item.type}
                        duration={item.duration}
                        onOpenImage={(url) => setActiveImageUrl(url)}
                        onLongPress={() => openActions(item)}
                        reactions={item.reactions}
                      />
                    </SwipeToReply>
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
          {replyTo ? (
            <View style={styles.replyPreview}>
              <View style={styles.replyTextWrap}>
                <Text style={styles.replyLabel} numberOfLines={1} ellipsizeMode="tail">
                  Replying to {replyTo.from === 'user' ? 'You' : resolvedReceiver?.name ?? 'User'}
                </Text>
                <Text style={styles.replySnippet} numberOfLines={1} ellipsizeMode="tail">
                  {replyTo.isImage ? 'Image' : replyTo.text}
                </Text>
              </View>
              <Pressable
                style={styles.replyClose}
                onPress={() => {
                  animateLayout(180);
                  setReplyTo(null);
                }}
                hitSlop={10}>
                <MaterialIcons name="close" size={16} color={Colors.textSecondary} />
              </Pressable>
            </View>
          ) : null}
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
              ref={inputRef}
              value={message}
              onChangeText={setMessage}
              placeholder={editingMessage ? 'Edit message' : 'Type a message'}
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
                {sending && uploadProgress > 0
                  ? `Uploading ${uploadProgress}%`
                  : sending
                  ? 'Sending'
                  : editingMessage
                  ? 'Save'
                  : 'Send'}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
      <Modal
        visible={Boolean(activeImageUrl)}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveImageUrl(null)}>
        <Pressable style={styles.imageBackdrop} onPress={() => setActiveImageUrl(null)}>
          <Pressable style={styles.imageModalCard} onPress={() => {}}>
            {activeImageUrl ? (
              <Image source={{ uri: activeImageUrl }} style={styles.imageFull} resizeMode="contain" />
            ) : null}
            <Pressable style={styles.imageClose} onPress={() => setActiveImageUrl(null)}>
              <MaterialIcons name="close" size={18} color={Colors.panelAccent} />
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
      <Modal transparent visible={Boolean(actionMessage)} animationType="fade" onRequestClose={closeActions}>
        <Pressable style={styles.actionsBackdrop} onPress={closeActions}>
          <Pressable style={styles.actionsCard} onPress={() => {}}>
            <Text style={styles.actionsTitle}>Message</Text>
            {actionMessage && isLikelyImageUrl(actionMessage.text) ? (
              <Pressable style={styles.actionsItem} onPress={handleActionViewImage}>
                <MaterialIcons name="open-in-full" size={18} color={Colors.panelAccent} />
                <Text style={styles.actionsText}>View image</Text>
              </Pressable>
            ) : null}
            <Pressable style={styles.actionsItem} onPress={handleActionReply}>
              <MaterialIcons name="reply" size={18} color={Colors.panelAccent} />
              <Text style={styles.actionsText}>Reply</Text>
            </Pressable>
            <Pressable style={styles.actionsItem} onPress={handleActionEdit}>
              <MaterialIcons name="edit" size={18} color={Colors.panelAccent} />
              <Text style={styles.actionsText}>Edit</Text>
            </Pressable>
            <Pressable style={styles.actionsItem} onPress={handleActionReact}>
              <MaterialIcons name="emoji-emotions" size={18} color={Colors.panelAccent} />
              <Text style={styles.actionsText}>React</Text>
            </Pressable>
            <Pressable style={styles.actionsItem} onPress={handleActionCopy}>
              <MaterialIcons name="content-copy" size={18} color={Colors.panelAccent} />
              <Text style={styles.actionsText}>Copy</Text>
            </Pressable>
            <Pressable style={styles.actionsItem} onPress={handleActionDelete}>
              <MaterialIcons name="delete" size={18} color={Colors.accent} />
              <Text style={[styles.actionsText, { color: Colors.accent }]}>Delete</Text>
            </Pressable>
            <Pressable style={styles.actionsItem} onPress={handleActionHideLocal}>
              <MaterialIcons name="visibility-off" size={18} color={Colors.textSecondary} />
              <Text style={[styles.actionsText, { color: Colors.textSecondary }]}>Hide (local)</Text>
            </Pressable>
            <Pressable style={styles.actionsCancel} onPress={closeActions}>
              <Text style={styles.actionsCancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
      <Modal transparent visible={Boolean(reactionTarget)} animationType="fade" onRequestClose={() => setReactionTarget(null)}>
        <Pressable style={styles.actionsBackdrop} onPress={() => setReactionTarget(null)}>
          <Pressable style={styles.reactionCard} onPress={() => {}}>
            <Text style={styles.actionsTitle}>React</Text>
            <View style={styles.reactionRow}>
              {['👍', '🔥', '😂', '❤️', '🚀'].map((emoji) => (
                <Pressable key={emoji} style={styles.reactionButton} onPress={() => applyReaction(emoji)}>
                  <Text style={styles.reactionEmoji}>{emoji}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable style={styles.actionsCancel} onPress={() => setReactionTarget(null)}>
              <Text style={styles.actionsCancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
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

function buildReplyMessage({ replyTo, message, receiverName }) {
  const author = replyTo?.from === 'user' ? 'You' : receiverName || 'User';
  const snippet = replyTo?.isImage
    ? 'Image'
    : truncate(String(replyTo?.text ?? '').replace(/\s+/g, ' ').trim(), 80);
  const header = snippet ? `↪ Reply to ${author}: ${snippet}` : `↪ Reply to ${author}`;
  return `${header}\n${message}`;
}

function truncate(value, max) {
  if (!value) return '';
  if (value.length <= max) return value;
  return `${value.slice(0, Math.max(0, max - 1))}…`;
}

function isLikelyImageUrl(raw) {
  const text = String(raw ?? '').trim();
  if (!/^https?:\/\//i.test(text)) return false;
  if (/\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(text)) return true;
  if (/cloudinary\.com\/.+\/image\/upload\//i.test(text)) return true;
  return false;
}

function SwipeToReply({ children, enabled = true, onReply }) {
  const translateX = useRef(new Animated.Value(0)).current;
  const triggered = useRef(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onStartShouldSetPanResponderCapture: () => false,
      onMoveShouldSetPanResponder: (_evt, gesture) => {
        if (!enabled) return false;
        if (gesture.numberActiveTouches && gesture.numberActiveTouches > 1) return false;
        const dx = Math.abs(gesture.dx);
        const dy = Math.abs(gesture.dy);
        return dx > 18 && dx > dy * 1.4;
      },
      onMoveShouldSetPanResponderCapture: (_evt, gesture) => {
        if (!enabled) return false;
        if (gesture.numberActiveTouches && gesture.numberActiveTouches > 1) return false;
        const dx = Math.abs(gesture.dx);
        const dy = Math.abs(gesture.dy);
        return dx > 18 && dx > dy * 1.4;
      },
      onPanResponderMove: (_evt, gesture) => {
        if (!enabled) return;
        const dx = Math.max(0, gesture.dx);
        translateX.setValue(Math.min(70, dx));
        if (!triggered.current && dx > 56) {
          triggered.current = true;
        }
      },
      onPanResponderRelease: () => {
        const didTrigger = triggered.current;
        triggered.current = false;
        Animated.spring(translateX, { toValue: 0, useNativeDriver: Platform.OS !== 'web' }).start();
        if (didTrigger) {
          onReply?.();
        }
      },
      onPanResponderTerminate: () => {
        triggered.current = false;
        Animated.spring(translateX, { toValue: 0, useNativeDriver: Platform.OS !== 'web' }).start();
      },
    })
  ).current;

  return (
    <Animated.View style={{ transform: [{ translateX }] }} {...panResponder.panHandlers}>
      {children}
    </Animated.View>
  );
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
    borderWidth: 0,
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
    paddingHorizontal: 0,
    width: '100%',
  },
  backButton: {
    width: 26,
    height: 26,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.45)',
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
    flex: 1,
    minWidth: 0,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.xs,
    flexShrink: 0,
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
  searchWrap: {
    width: '100%',
    paddingTop: 0,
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
  replyPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.72)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  replyTextWrap: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  replyLabel: {
    color: Colors.panelAccent,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
  replySnippet: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  replyClose: {
    width: 28,
    height: 28,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.35)',
  },
  imageBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  imageModalCard: {
    width: '100%',
    maxWidth: 720,
    maxHeight: '85%',
    borderRadius: Radius.lg,
    backgroundColor: 'rgba(12, 18, 26, 0.98)',
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    overflow: 'hidden',
  },
  imageFull: {
    width: '100%',
    height: '100%',
  },
  imageClose: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    width: 34,
    height: 34,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.6)',
  },
  actionsBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 8, 12, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  actionsCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(12, 18, 26, 0.98)',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  actionsTitle: {
    color: Colors.secondary,
    fontSize: 14,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  actionsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.15)',
    backgroundColor: 'rgba(10, 26, 36, 0.35)',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  actionsText: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  actionsCancel: {
    marginTop: Spacing.xs,
    alignItems: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.sm,
    backgroundColor: 'rgba(10, 16, 24, 0.35)',
  },
  actionsCancelText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.display,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  reactionCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(12, 18, 26, 0.98)',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  reactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  reactionButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.2)',
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.35)',
  },
  reactionEmoji: {
    fontSize: 18,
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
