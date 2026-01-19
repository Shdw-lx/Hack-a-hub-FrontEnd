import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { useEffect, useRef } from 'react';

import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function NeonButton({ label, onPress, disabled = false }) {
  const scale = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 1600,
          useNativeDriver: false,
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 1600,
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [glow]);

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.96,
      useNativeDriver: false,
      speed: 20,
      bounciness: 6,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: false,
      speed: 20,
      bounciness: 6,
    }).start();
  };

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      onPressIn={disabled ? undefined : handlePressIn}
      onPressOut={disabled ? undefined : handlePressOut}
      disabled={disabled}>
      <Animated.View
        style={[
          styles.button,
          disabled && styles.buttonDisabled,
          {
            transform: [{ scale }],
            shadowOpacity: glow.interpolate({
              inputRange: [0, 1],
              outputRange: [0.18, 0.4],
            }),
          },
        ]}>
        <Text style={[styles.label, disabled && styles.labelDisabled]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: 'rgba(12, 26, 34, 0.9)',
    borderWidth: 1,
    borderColor: Colors.panelAccent,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    shadowColor: Colors.panelAccent,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  label: {
    color: Colors.panelAccent,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
    fontFamily: Fonts.display,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  labelDisabled: {
    color: Colors.textSecondary,
  },
});
