import { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import BackgroundPulse from '../components/BackgroundPulse';
import MotionView from '../components/MotionView';
import NeonButton from '../components/NeonButton';
import { useAppAlert } from '../components/AppAlertProvider';
import { setAppStateKey } from '../../../src/storage/appStorage';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

const logo = require('../../../assets/images/logohah.png');

export default function OnboardingScreen({ navigation }) {
  const { width, height } = useWindowDimensions();
  const scrollRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [index, setIndex] = useState(0);
  const { showAlert } = useAppAlert();
  const isWeb = Platform.OS === 'web';
  const pageWidth = Math.max(1, Math.floor(width));
  const carouselMinHeight = Math.max(360, height - 300);

  const pages = useMemo(
    () => [
      {
        key: 'welcome',
        title: 'Hack-a-hub',
        subtitle: 'Build. Ship. Connect.',
        body: 'A neon hub to share progress, collaborate, and level up your stack.',
        icon: 'hub',
      },
      {
        key: 'feed',
        title: 'Post Drops',
        subtitle: 'Text or Media',
        body: 'Share updates with tags, glow posts you like, and discuss in threads.',
        icon: 'rocket',
      },
      {
        key: 'chat',
        title: 'Realtime Chat',
        subtitle: 'Conversations',
        body: 'Start a conversation from a post and keep your collabs moving.',
        icon: 'chat-bubble-outline',
      },
      {
        key: 'terminal',
        title: 'Terminal Signals',
        subtitle: 'Events',
        body: 'Track important signals: glows, new messages, and milestone unlocks.',
        icon: 'terminal',
      },
    ],
    []
  );

  const handleSkip = async () => {
    try {
      await setAppStateKey('hasSeenOnboarding', true);
      navigation?.replace?.('Welcome');
    } catch (error) {
      showAlert('Continue Failed', error?.message ?? 'Please try again.');
    }
  };

  const handleNext = async () => {
    if (index < pages.length - 1) {
      scrollRef.current?.scrollTo({ x: width * (index + 1), animated: true });
      return;
    }
    await handleSkip();
  };

  return (
    <SafeAreaView style={styles.container}>
      <BackgroundPulse />
      <View style={styles.topBar}>
        <Pressable style={styles.skipButton} onPress={handleSkip} hitSlop={8}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </View>

      <View style={styles.hero}>
        <MotionView delay={40}>
          <View style={styles.heroInner}>
            <Image source={logo} style={styles.logo} />
            <View style={styles.logoGlow} pointerEvents="none" />
          </View>
        </MotionView>
      </View>

      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled={!isWeb}
        snapToInterval={isWeb ? pageWidth : undefined}
        snapToAlignment={isWeb ? 'start' : undefined}
        decelerationRate={isWeb ? 'fast' : 'normal'}
        disableIntervalMomentum={isWeb}
        directionalLockEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        style={styles.pager}
        contentContainerStyle={[
          styles.pagerContent,
          { minHeight: carouselMinHeight },
        ]}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: false,
        })}
        onScrollEndDrag={(event) => {
          if (!isWeb) {
            return;
          }
          const next = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
          setIndex(Math.max(0, Math.min(pages.length - 1, next)));
        }}
        onMomentumScrollEnd={(event) => {
          const next = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
          setIndex(Math.max(0, Math.min(pages.length - 1, next)));
        }}>
        {pages.map((page, idx) => (
          <View key={page.key} style={[styles.page, { width: pageWidth }]}>
            <Animated.View
              style={[
                styles.card,
                {
                  opacity: scrollX.interpolate({
                    inputRange: [(idx - 1) * pageWidth, idx * pageWidth, (idx + 1) * pageWidth],
                    outputRange: [0.35, 1, 0.35],
                    extrapolate: 'clamp',
                  }),
                  transform: [
                    {
                      translateY: scrollX.interpolate({
                        inputRange: [(idx - 1) * pageWidth, idx * pageWidth, (idx + 1) * pageWidth],
                        outputRange: [14, 0, 14],
                        extrapolate: 'clamp',
                      }),
                    },
                    {
                      scale: scrollX.interpolate({
                        inputRange: [(idx - 1) * pageWidth, idx * pageWidth, (idx + 1) * pageWidth],
                        outputRange: [0.98, 1, 0.98],
                        extrapolate: 'clamp',
                      }),
                    },
                  ],
                },
              ]}>
              <View style={styles.cardIcon}>
                <MaterialIcons name={page.icon} size={20} color={Colors.panelAccent} />
              </View>
              <Text style={styles.title}>{page.title}</Text>
              <Text style={styles.subtitle}>{page.subtitle}</Text>
              <Text style={styles.body}>{page.body}</Text>
            </Animated.View>

            <View style={styles.dots}>
              {pages.map((_, dot) => (
                <Animated.View
                  key={`dot-${dot}`}
                  style={[
                    styles.dot,
                    {
                      opacity: scrollX.interpolate({
                        inputRange: [(dot - 1) * pageWidth, dot * pageWidth, (dot + 1) * pageWidth],
                        outputRange: [0.35, 1, 0.35],
                        extrapolate: 'clamp',
                      }),
                      transform: [
                        {
                          scale: scrollX.interpolate({
                            inputRange: [(dot - 1) * pageWidth, dot * pageWidth, (dot + 1) * pageWidth],
                            outputRange: [0.9, 1.15, 0.9],
                            extrapolate: 'clamp',
                          }),
                        },
                      ],
                      backgroundColor: scrollX.interpolate({
                        inputRange: [(dot - 1) * pageWidth, dot * pageWidth, (dot + 1) * pageWidth],
                        outputRange: [
                          'rgba(90, 220, 255, 0.12)',
                          'rgba(90, 220, 255, 0.65)',
                          'rgba(90, 220, 255, 0.12)',
                        ],
                        extrapolate: 'clamp',
                      }),
                    },
                  ]}
                />
              ))}
            </View>
          </View>
        ))}
      </Animated.ScrollView>

      <View style={styles.bottomBar}>
        <NeonButton
          label={index === pages.length - 1 ? 'Get Started' : 'Next'}
          onPress={handleNext}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    paddingTop: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    alignItems: 'flex-end',
  },
  skipButton: {
    minHeight: 40,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.35)',
  },
  skipText: {
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontSize: 11,
    fontFamily: Fonts.display,
  },
  page: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'flex-end',
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  hero: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  pager: {
    flexGrow: 0,
  },
  pagerContent: {
    alignItems: 'stretch',
  },
  heroInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 140,
    height: 140,
    resizeMode: 'contain',
  },
  logoGlow: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 120,
    backgroundColor: Colors.panelGlow,
    opacity: 0.14,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 26, 36, 0.72)',
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  cardIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.4)',
    marginBottom: Spacing.xs,
  },
  title: {
    color: Colors.secondary,
    fontSize: 20,
    letterSpacing: 1,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
  },
  subtitle: {
    color: Colors.panelAccent,
    fontSize: 12,
    fontFamily: Fonts.display,
    textTransform: 'uppercase',
    letterSpacing: 1,
    opacity: 0.9,
  },
  body: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    fontFamily: Fonts.body,
    marginTop: Spacing.xs,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(90, 220, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.25)',
  },
  bottomBar: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.md,
  },
});
