import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { Platform } from 'react-native';
import { useEffect, useRef } from 'react';

import WaveformStrip from './WaveformStrip';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function ChatBubble({ text, from, type = 'text', duration = '0:14' }) {
  const isUser = from === 'user';
  const floatAnim = useRef(new Animated.Value(0)).current;
  const imageUrl = type !== 'voice' && typeof text === 'string' ? getImageUrl(text) : null;
  const shouldFloat = !imageUrl;

  useEffect(() => {
    if (!shouldFloat) {
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 1400,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1400,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim, shouldFloat]);

  return (
    <View style={[styles.row, isUser ? styles.rowEnd : styles.rowStart]}>
      <Animated.View
        style={[
          styles.bubble,
          isUser ? styles.userBubble : styles.assistantBubble,
          imageUrl ? styles.mediaBubble : null,
          {
            transform: [
              {
                translateY: floatAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: shouldFloat ? [0, -3] : [0, 0],
                }),
              },
            ],
          },
        ]}>
        {type === 'voice' ? (
          <View style={styles.voiceRow}>
            <WaveformStrip variant={isUser ? 'user' : 'assistant'} />
            <Text style={styles.voiceDuration}>{duration}</Text>
          </View>
        ) : imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
        ) : (
          <Text style={styles.message}>{text}</Text>
        )}
      </Animated.View>
    </View>
  );
}

function getImageUrl(raw) {
  const trimmed = raw.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    return null;
  }
  if (/\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(trimmed)) {
    return trimmed;
  }
  if (/cloudinary\.com\/.+\/image\/upload\//i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  rowEnd: {
    justifyContent: 'flex-end',
  },
  rowStart: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    marginBottom: Spacing.sm,
  },
  userBubble: {
    backgroundColor: Colors.primary,
  },
  assistantBubble: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  mediaBubble: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  message: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.body,
  },
  voiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  voiceDuration: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  image: {
    width: 220,
    height: 220,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
});