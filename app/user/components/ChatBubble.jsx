import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useEffect, useRef } from 'react';

import WaveformStrip from './WaveformStrip';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function ChatBubble({
  text,
  from,
  type = 'text',
  duration = '0:14',
  onOpenImage,
  onLongPress,
  reactions,
}) {
  const isUser = from === 'user';
  const floatAnim = useRef(new Animated.Value(0)).current;
  const reply = type !== 'voice' && typeof text === 'string' ? parseReply(text) : null;
  const bodyText = reply ? reply.body : text;
  const imageUrl = type !== 'voice' && typeof bodyText === 'string' ? getImageUrl(bodyText) : null;
  const shouldFloat = !imageUrl;
  const handlePress = imageUrl && onOpenImage ? () => onOpenImage(imageUrl) : undefined;
  const reactionText = typeof reactions === 'string' && reactions.trim() ? reactions.trim() : null;

  useEffect(() => {
    if (!shouldFloat) {
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1400,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim, shouldFloat]);

  return (
    <View style={[styles.row, isUser ? styles.rowEnd : styles.rowStart]}>
      <Pressable
        onPress={handlePress}
        onLongPress={onLongPress}
        delayLongPress={260}
        disabled={!handlePress && !onLongPress}
        style={[
          styles.pressWrap,
          isUser ? styles.pressWrapEnd : styles.pressWrapStart,
        ]}>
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
            <>
              {reply ? (
                <View style={styles.replyHeader}>
                  <Text style={styles.replyLabel} numberOfLines={1} ellipsizeMode="tail">
                    {reply.label}
                  </Text>
                  {reply.snippet ? (
                    <Text style={styles.replySnippet} numberOfLines={1} ellipsizeMode="tail">
                      {reply.snippet}
                    </Text>
                  ) : null}
                </View>
              ) : null}
              <View style={styles.imagePress}>
                <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
              </View>
            </>
          ) : (
            <>
              {reply ? (
                <View style={styles.replyHeader}>
                  <Text style={styles.replyLabel} numberOfLines={1} ellipsizeMode="tail">
                    {reply.label}
                  </Text>
                  {reply.snippet ? (
                    <Text style={styles.replySnippet} numberOfLines={1} ellipsizeMode="tail">
                      {reply.snippet}
                    </Text>
                  ) : null}
                </View>
              ) : null}
              <Text style={styles.message} allowFontScaling={false}>{String(bodyText ?? '').split(/(\p{Emoji_Presentation}+)/u).map((segment, i) => /\p{Emoji_Presentation}/u.test(segment) ?
                <Text key={i} style={{ fontFamily :  undefined }}>{segment}</Text>
                : segment  
            )}</Text>
            </>
          )}
          {reactionText ? (
            <View style={styles.reactionRow}>
              <Text style={styles.reactionText}>{reactionText}</Text>
            </View>
          ) : null}
        </Animated.View>
      </Pressable>
    </View>
  );
}

function parseReply(raw) {
  const parts = String(raw ?? '').split('\n');
  if (parts.length < 2) {
    return null;
  }
  const header = parts[0].trim();
  if (!header.startsWith('↪ Reply to ')) {
    return null;
  }
  const body = parts.slice(1).join('\n').trim();
  const match = header.match(/^↪ Reply to (.+?)(?::\s*(.+))?$/);
  const who = match?.[1]?.trim() || 'User';
  const snippet = match?.[2]?.trim() || '';
  return {
    label: `Replying to ${who}`,
    snippet,
    body,
  };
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
  pressWrap: {
    maxWidth: '78%',
    flexShrink: 1,
    flexGrow: 0,
  },
  pressWrapEnd: {
    alignSelf: 'flex-end',
  },
  pressWrapStart: {
    alignSelf: 'flex-start',
  },
  bubble: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    marginBottom: Spacing.sm,
    width: '100%',
    flexShrink: 1,
    flexWrap: 'wrap',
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
    flexShrink: 1,
    flexWrap: 'wrap',
    includeFontPadding: false,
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
  imagePress: {
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  replyHeader: {
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(90, 220, 255, 0.6)',
    backgroundColor: 'rgba(10, 16, 24, 0.35)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    marginBottom: Spacing.xs,
    borderTopLeftRadius: Radius.md,
    borderTopRightRadius: Radius.md,
  },
  replyLabel: {
    color: Colors.panelAccent,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
  replySnippet: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
    marginTop: 2,
  },
  reactionRow: {
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.18)',
    backgroundColor: 'rgba(10, 26, 36, 0.25)',
  },
  reactionText: {
    color: Colors.panelAccent,
    fontSize: 14,
  },
});
