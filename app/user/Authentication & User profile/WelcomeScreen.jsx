import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useEffect, useRef } from 'react';

import NeonButton from '../components/NeonButton';
import MotionView from '../components/MotionView';
import BackgroundPulse from '../components/BackgroundPulse';
import CircuitBackdrop from '../components/CircuitBackdrop';
import LogoField from '../components/LogoField';
import LogoGlyph from '../components/LogoGlyph';
import useResponsive from '../components/useResponsive';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function WelcomeScreen({ onLogin, onRegister }) {
  const { contentStyle } = useResponsive();
  const power = useRef(new Animated.Value(0)).current;
  const flicker = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(power, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true,
    }).start();
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(flicker, { toValue: 1, duration: 120, useNativeDriver: true }),
        Animated.timing(flicker, { toValue: 0, duration: 180, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [power, flicker]);

  const handleSelect = (next) => {
    Animated.timing(power, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => next?.());
  };
  return (
    <View style={styles.container}>
      <BackgroundPulse />
      <LogoField opacity={0.1} />
      <CircuitBackdrop />
      <View style={styles.scanlineWrap} pointerEvents="none" />
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, contentStyle]}>
        <MotionView delay={40}>
          <Animated.Text
            style={[
              styles.titleTop,
              {
                opacity: flicker.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.75, 1],
                }),
              },
            ]}>
            Hack-a-Hub
          </Animated.Text>
        </MotionView>
        <View style={styles.centerStage}>
          <View style={styles.logoStage}>
            <Animated.View
              style={[
                styles.logoGlow,
                {
                  opacity: power.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.2, 0.65],
                  }),
                  transform: [
                    {
                      scale: power.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.95, 1.05],
                      }),
                    },
                  ],
                },
              ]}>
              <LogoGlyph size={200} />
            </Animated.View>
          </View>
          <Text style={styles.subtitle}>Enter the developer network.</Text>
        </View>
        <MotionView delay={140}>
          <View style={styles.ctaDock}>
            <NeonButton label="Sign In" onPress={() => handleSelect(onLogin)} />
            <NeonButton label="Create Account" onPress={() => handleSelect(onRegister)} />
            <Text style={styles.description}>
              Build, ship, and collaborate with a neon community.
            </Text>
          </View>
        </MotionView>
      </ScrollView>
    </View>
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
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  titleTop: {
    textAlign: 'center',
    fontSize: 28,
    color: Colors.secondary,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 2,
    textShadowColor: Colors.panelAccent,
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 12,
  },
  centerStage: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  logoStage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoGlow: {
    borderRadius: 120,
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.6,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 0 },
  },
  subtitle: {
    fontSize: 15,
    color: Colors.panelAccent,
    fontFamily: Fonts.body,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontFamily: Fonts.body,
    textAlign: 'center',
  },
  ctaDock: {
    gap: Spacing.sm,
  },
  scanlineWrap: {
    ...StyleSheet.absoluteFillObject,
  },
});
