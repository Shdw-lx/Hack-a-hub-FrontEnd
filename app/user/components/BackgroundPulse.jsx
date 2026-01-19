import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Colors } from '../styles/theme';

export default function BackgroundPulse() {
  const pulse = useRef(new Animated.Value(0)).current;
  const drift = useRef(new Animated.Value(0)).current;
  const scan = useRef(new Animated.Value(0)).current;
  const { height, width } = useWindowDimensions();

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 6000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 6000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  useEffect(() => {
    const driftLoop = Animated.loop(
      Animated.timing(drift, {
        toValue: 1,
        duration: 14000,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      })
    );
    const scanLoop = Animated.loop(
      Animated.timing(scan, {
        toValue: 1,
        duration: 6000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    driftLoop.start();
    scanLoop.start();
    return () => {
      driftLoop.stop();
      scanLoop.stop();
    };
  }, [drift, scan]);

  const glowScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1.1],
  });

  const glowOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.12, 0.25],
  });
  const driftX = drift.interpolate({
    inputRange: [0, 1],
    outputRange: [-width * 0.2, width * 0.2],
  });
  const scanY = scan.interpolate({
    inputRange: [0, 1],
    outputRange: [-40, height + 40],
  });

  return (
    <View style={styles.container} pointerEvents="none">
      <Animated.View
        style={[
          styles.glow,
          {
            opacity: glowOpacity,
            transform: [{ scale: glowScale }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.drift,
          {
            transform: [{ translateX: driftX }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.scanLine,
          {
            transform: [{ translateY: scanY }],
          },
        ]}
      />
      <View style={styles.grid} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  glow: {
    position: 'absolute',
    top: -40,
    right: -20,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: Colors.panelGlow,
  },
  drift: {
    position: 'absolute',
    top: '30%',
    left: -80,
    width: 220,
    height: 120,
    borderRadius: 90,
    backgroundColor: 'rgba(157, 0, 255, 0.12)',
    transform: [{ rotate: '-12deg' }],
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(90, 220, 255, 0.2)',
    opacity: 0.4,
  },
  grid: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.2,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.08)',
  },
});
