import {
  AppState,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MaterialIcons } from '@expo/vector-icons';

import AttachmentMenu from '../components/AttachmentMenu';
import ChatBubble from '../components/ChatBubble';
import BackgroundPulse from '../components/BackgroundPulse';
import SwipeBackContainer from '../components/SwipeBackContainer';
import MotionView from '../components/MotionView';
import useResponsive from '../components/useResponsive';
import Loader from '../components/Loader';
import { useAppAlert } from '../components/AppAlertProvider';
import { startAiSession, aiQuery } from '../../../src/api/ai';
import { sendPushToUser } from '../../../src/api/push';
import { useAuth } from '../state/AuthContext';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

const COOLDOWN_MS = 5000;

export default function AIScreen({ navigation }) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [loadingSession, setLoadingSession] = useState(false);
  const [sending, setSending] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [inputHeight, setInputHeight] = useState(40);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [showAttach, setShowAttach] = useState(false);
  const isAndroid = Platform.OS === 'android';
  const tabBarHeight = 64;
  const keyboardOffset = Platform.OS === 'ios' ? 96 : 0;
  const keyboardLift = Math.max(0, keyboardHeight - tabBarHeight);
  const maxInputHeight = 140;
  const attachBottom = keyboardLift + 84;
  const { contentStyle } = useResponsive();
  const { token, user } = useAuth();
  const { showAlert } = useAppAlert();
  const hasMessages = messages.length > 0;
  const cooldownActive = cooldownUntil > Date.now();
  const cooldownRef = useRef(null);
  const appStateRef = useRef(AppState.currentState);

  const logs = useMemo(
    () =>
      messages.map((item) => ({
        id: item.id,
        topic: item.text,
        time: item.timeLabel,
        from: item.from,
      })),
    [messages]
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      appStateRef.current = nextState;
    });
    return () => {
      subscription.remove();
    };
  }, []);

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

  useEffect(() => {
    if (!token || sessionId || loadingSession) {
      return;
    }
    setLoadingSession(true);
    startAiSession(token, 'Hack-a-Hub Session')
      .then((data) => {
        const nextId = data?.sessionId ?? data?.id ?? data?.data?.sessionId ?? data?.data?.id;
        setSessionId(nextId ?? null);
      })
      .catch((error) => {
        showAlert('AI Session Failed', error.message);
      })
      .finally(() => {
        setLoadingSession(false);
      });
  }, [token, sessionId, loadingSession]);

  useEffect(() => {
    if (!cooldownActive && cooldownRef.current) {
      clearTimeout(cooldownRef.current);
      cooldownRef.current = null;
    }
  }, [cooldownActive]);

  useEffect(() => {
    return () => {
      if (cooldownRef.current) {
        clearTimeout(cooldownRef.current);
      }
    };
  }, []);

  const appendMessage = (payload) => {
    setMessages((prev) => [...prev, normalizeMessage(payload)]);
  };

  const handleSend = async () => {
    const prompt = message.trim();
    if (!prompt || sending || cooldownActive) {
      return;
    }
    if (!token || !sessionId) {
      showAlert('AI Error', 'Session is not ready yet.');
      return;
    }

    const now = Date.now();
    appendMessage({
      id: `user-${now}`,
      from: 'user',
      text: prompt,
      createdAt: now,
    });
    setMessage('');
    setSending(true);

    try {
      const data = await aiQuery(token, sessionId, prompt);
      const answer = extractAnswer(data);
      appendMessage({
        id: `assistant-${Date.now()}`,
        from: 'assistant',
        text: answer,
        createdAt: Date.now(),
      });
      if (appStateRef.current !== 'active' && user?.uid) {
        await sendPushToUser(token, {
          toUid: user.uid,
          title: 'HackAI replied',
          body: answer,
          data: { type: 'ai' },
        });
      }
    } catch (error) {
      if (error.status === 429) {
        const until = Date.now() + COOLDOWN_MS;
        setCooldownUntil(until);
        appendMessage({
          id: `system-${Date.now()}`,
          from: 'assistant',
          text: 'Rate limit hit. Please wait a few seconds before trying again.',
          createdAt: Date.now(),
        });
        cooldownRef.current = setTimeout(() => {
          setCooldownUntil(0);
        }, COOLDOWN_MS);
      } else {
        showAlert('AI Error', error.message);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.container}>
      <BackgroundPulse />

      <View style={styles.maintenanceOverlay}>
        <View style={styles.maintenanceCard}>
          <MaterialIcons name="build" size={40} color={Colors.panelAccent} />
          <Text style={styles.maintenanceTitle}>Under Maintenance</Text>
          <Text style={styles.maintenanceText}>
            This area is currently under maintenance.{'\n'}Please check back later.
          </Text>
        </View>
      </View>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={keyboardOffset}>
        <SwipeBackContainer
          onBack={() => navigation.navigate('AILog', { logs })}
          style={[styles.container, isAndroid && { paddingBottom: keyboardLift }]}>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[styles.content, contentStyle]}
            keyboardShouldPersistTaps="handled">
            <MotionView delay={40}>
              <Text style={styles.title}>AI Assistant</Text>
              <Pressable onPress={() => navigation.navigate('AILog', { logs })}>
                <Text style={styles.link}>View logs</Text>
              </Pressable>
            </MotionView>
            {loadingSession ? <Loader /> : null}
            {hasMessages ? (
              messages.map((item, index) => (
                <MotionView key={item.id} delay={120 + index * 50}>
                  <ChatBubble from={item.from} text={item.text} />
                </MotionView>
              ))
            ) : (
              <MotionView delay={120}>
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyTitle}>No messages yet</Text>
                  <Text style={styles.emptyText}>
                    Ask the assistant anything to start.
                  </Text>
                </View>
              </MotionView>
            )}
          </ScrollView>
          <AttachmentMenu
            visible={showAttach}
            bottomOffset={attachBottom}
            onClose={() => setShowAttach(false)}
          />
          <View style={styles.inputBar}>
            <Pressable
              style={styles.attachButton}
              onPress={() => setShowAttach((prev) => !prev)}>
              <MaterialIcons name="add" size={20} color={Colors.panelAccent} />
            </Pressable>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Ask the assistant"
              placeholderTextColor={Colors.textSecondary}
              style={[styles.input, { height: Math.min(inputHeight, maxInputHeight) }]}
              multiline
              textAlignVertical="top"
              onContentSizeChange={(event) =>
                setInputHeight(Math.max(40, event.nativeEvent.contentSize.height))
              }
            />
            <Pressable
              style={styles.sendButton}
              onPress={handleSend}
              disabled={sending || cooldownActive || !message.trim()}>
              <Text style={styles.sendText}>
                {cooldownActive ? 'Cooldown' : sending ? 'Sending' : 'Send'}
              </Text>
            </Pressable>
          </View>
        </SwipeBackContainer>
      </KeyboardAvoidingView>
    </View>
  );
}

function normalizeMessage(payload) {
  const createdAt = payload.createdAt ?? Date.now();
  return {
    id: payload.id ?? `${payload.from}-${createdAt}`,
    from: payload.from ?? 'assistant',
    text: payload.text ?? '',
    createdAt,
    timeLabel: payload.timeLabel ?? new Date(createdAt).toLocaleTimeString(),
  };
}

function extractAnswer(data) {
  if (!data) {
    return 'No response received.';
  }
  return (
    data.answer ||
    data.response ||
    data.message ||
    data.data?.answer ||
    data.data?.response ||
    data.data?.message ||
    'No response received.'
  );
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
  title: {
    color: Colors.secondary,
    fontSize: 20,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    textShadowColor: Colors.panelAccent,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10,
    marginBottom: Spacing.sm,
  },
  link: {
    color: Colors.secondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
    marginBottom: Spacing.md,
    fontFamily: Fonts.display,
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

  maintenanceOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5, 10, 18, 0.92)',
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  maintenanceCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.95)',
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
    width: '100%',
    maxWidth: 360,
  },
  maintenanceTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    marginTop: Spacing.sm,
  },
  maintenanceText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: Fonts.body,
    textAlign: 'center',
    lineHeight: 20,
  },
});
