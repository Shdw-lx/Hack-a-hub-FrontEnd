import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import BackNavigator from '../components/BackNavigator';
import BackgroundPulse from '../components/BackgroundPulse';
import MotionView from '../components/MotionView';
import WaveformStrip from '../components/WaveformStrip';
import useResponsive from '../components/useResponsive';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function CallScreen({ onBack, mode = 'video' }) {
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(mode === 'audio');
  const [showChat, setShowChat] = useState(false);
  const [draft, setDraft] = useState('');
  const { contentStyle } = useResponsive();
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const { width } = useWindowDimensions();
  const contentMaxWidth = contentStyle.maxWidth ?? width;
  const horizontalPadding = contentStyle.paddingHorizontal ?? Spacing.lg;
  const containerWidth = Math.min(width, contentMaxWidth);
  const effectiveWidth = containerWidth - horizontalPadding * 2;
  const tileWidth = Math.max(0, (effectiveWidth - Spacing.md) / 2);
  const participants = [];
  const chatMessages = [];
  const hasParticipants = participants.length > 0;
  const hasChat = chatMessages.length > 0;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  const pulseBorder = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(90, 220, 255, 0.3)', 'rgba(157, 0, 255, 0.7)'],
  });
  const pulseShadow = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.2, 0.38],
  });
  const speakingBorder = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(0, 255, 255, 0.6)', 'rgba(0, 255, 255, 0.95)'],
  });

  return (
    <BackNavigator onBack={onBack} title={mode === 'audio' ? 'Audio Call' : 'Video Call'} style={styles.container}>
      <BackgroundPulse />
      <ScrollView style={styles.container} contentContainerStyle={[styles.content, contentStyle]}>
        <MotionView delay={40}>
          <View style={styles.callHeader}>
            <View>
              <Text style={styles.title}>{mode === 'audio' ? 'Audio Call' : 'Video Call'}</Text>
              <Text style={styles.subtitle}>02:18 · 4 participants</Text>
            </View>
            <Pressable style={styles.statusPill}>
              <MaterialIcons name="lock" size={14} color={Colors.panelAccent} />
              <Text style={styles.statusText}>Encrypted</Text>
            </Pressable>
          </View>
        </MotionView>

        <View style={styles.grid}>
          {hasParticipants ? (
            participants.map((person, index) => (
              <MotionView key={person.id} delay={120 + index * 70}>
                <Animated.View
                  style={[
                    styles.tile,
                    {
                      width: tileWidth,
                      borderColor: person.speaking ? speakingBorder : pulseBorder,
                      shadowOpacity: person.speaking ? 0.6 : pulseShadow,
                    },
                  ]}>
                  <View style={styles.tileTop}>
                    <Text style={styles.tileName}>{person.name}</Text>
                    <MaterialIcons
                      name={person.cameraOn ? 'videocam' : 'videocam-off'}
                      size={16}
                      color={Colors.panelAccent}
                    />
                  </View>
                  {mode === 'audio' || !person.cameraOn ? (
                    <View style={styles.avatarRing}>
                      <Text style={styles.avatarLetter}>{person.name[0]}</Text>
                      <WaveformStrip variant="assistant" />
                    </View>
                  ) : (
                    <View style={styles.videoPlaceholder}>
                      <Text style={styles.videoText}>Live feed</Text>
                    </View>
                  )}
                </Animated.View>
              </MotionView>
            ))
          ) : (
            <MotionView delay={120}>
              <View style={styles.emptyGridCard}>
                <Text style={styles.emptyTitle}>Waiting for participants</Text>
                <Text style={styles.emptyText}>
                  Invite others to join the call.
                </Text>
              </View>
            </MotionView>
          )}
        </View>

        {showChat ? (
          <MotionView delay={80}>
            <View style={styles.chatPanel}>
              <View style={styles.chatHeader}>
                <Text style={styles.chatTitle}>Call Chat</Text>
                <Pressable onPress={() => setShowChat(false)}>
                  <MaterialIcons name="close" size={18} color={Colors.panelAccent} />
                </Pressable>
              </View>
              <View style={styles.chatList}>
                {hasChat ? (
                  chatMessages.map((item) => (
                    <View key={item.id} style={styles.chatItem}>
                      <Text style={styles.chatAuthor}>{item.from}</Text>
                      <Text style={styles.chatText}>{item.text}</Text>
                    </View>
                  ))
                ) : (
                  <View style={styles.chatEmpty}>
                    <Text style={styles.chatEmptyText}>No call messages yet.</Text>
                  </View>
                )}
              </View>
              <View style={styles.chatInputRow}>
                <TextInput
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="Message the call"
                  placeholderTextColor={Colors.textSecondary}
                  style={styles.chatInput}
                />
                <Pressable style={styles.chatSend} onPress={() => setDraft('')}>
                  <Text style={styles.chatSendText}>Send</Text>
                </Pressable>
              </View>
            </View>
          </MotionView>
        ) : null}
      </ScrollView>

      <View style={styles.controls}>
        <Pressable style={styles.controlButton} onPress={() => setMuted((prev) => !prev)}>
          <MaterialIcons name={muted ? 'mic-off' : 'mic'} size={20} color={Colors.panelAccent} />
        </Pressable>
        <Pressable style={styles.controlButton} onPress={() => setCameraOff((prev) => !prev)}>
          <MaterialIcons
            name={cameraOff ? 'videocam-off' : 'videocam'}
            size={20}
            color={Colors.panelAccent}
          />
        </Pressable>
        <Pressable style={styles.controlButton} onPress={() => setShowChat((prev) => !prev)}>
          <MaterialIcons name="chat-bubble-outline" size={20} color={Colors.panelAccent} />
        </Pressable>
        <Pressable style={[styles.controlButton, styles.endButton]} onPress={onBack}>
          <MaterialIcons name="call-end" size={20} color={Colors.accent} />
        </Pressable>
      </View>
    </BackNavigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing.xl + 120,
  },
  callHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 22,
    fontFamily: Fonts.title,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
    fontFamily: Fonts.body,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 26, 36, 0.5)',
  },
  statusText: {
    color: Colors.panelAccent,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  emptyGridCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.8)',
    padding: Spacing.xl,
    gap: Spacing.sm,
    alignItems: 'center',
    width: '100%',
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
  tile: {
    minWidth: 0,
    backgroundColor: 'rgba(10, 16, 24, 0.86)',
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.sm,
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  tileTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tileName: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.body,
  },
  avatarRing: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(8, 18, 26, 0.65)',
  },
  avatarLetter: {
    color: Colors.panelAccent,
    fontSize: 24,
    fontWeight: '600',
    fontFamily: Fonts.display,
  },
  videoPlaceholder: {
    height: 140,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(8, 18, 26, 0.65)',
  },
  videoText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  chatPanel: {
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(8, 20, 28, 0.95)',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatTitle: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.display,
  },
  chatList: {
    gap: Spacing.sm,
  },
  chatEmpty: {
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  chatEmptyText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  chatItem: {
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: 'rgba(10, 16, 24, 0.6)',
  },
  chatAuthor: {
    color: Colors.panelAccent,
    fontSize: 12,
    fontFamily: Fonts.display,
  },
  chatText: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
    fontFamily: Fonts.body,
  },
  chatInputRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  chatInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    color: Colors.textPrimary,
    fontFamily: Fonts.body,
  },
  chatSend: {
    borderWidth: 1,
    borderColor: Colors.secondary,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  chatSendText: {
    color: Colors.secondary,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: Fonts.display,
  },
  controls: {
    position: 'absolute',
    left: Spacing.xl,
    right: Spacing.xl,
    bottom: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(8, 20, 28, 0.95)',
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  controlButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 26, 36, 0.6)',
  },
  endButton: {
    borderColor: 'rgba(255, 0, 80, 0.4)',
  },
});
