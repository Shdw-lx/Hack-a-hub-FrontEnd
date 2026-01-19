import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

export default function MotionView({
  children,
  style,
  delay = 0,
  duration = 260,
  translateY = 14,
  scaleFrom = 0.98,
  shimmer = true,
}) {
  const anim = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const [layoutWidth, setLayoutWidth] = useState(0);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [anim, delay, duration]);

  useEffect(() => {
    if (!shimmer) {
      return undefined;
    }
    shimmerAnim.setValue(0);
    Animated.timing(shimmerAnim, {
      toValue: 1,
      duration: 900,
      delay: delay + 120,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
    return undefined;
  }, [delay, shimmer, shimmerAnim]);

  return (
    <Animated.View
      onLayout={(event) => setLayoutWidth(event.nativeEvent.layout.width)}
      style={[
        {
          opacity: anim,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [translateY, 0],
              }),
            },
            {
              scale: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [scaleFrom, 1],
              }),
            },
          ],
        },
        style,
      ]}>
      {children}
      {shimmer ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.shimmer,
            {
              transform: [
                {
                  translateX: shimmerAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-(layoutWidth || 280), layoutWidth || 280],
                  }),
                },
                { rotate: '-8deg' },
              ],
              opacity: shimmerAnim.interpolate({
                inputRange: [0, 0.3, 1],
                outputRange: [0, 0.25, 0],
              }),
              width: Math.max(80, (layoutWidth || 280) * 0.35),
            },
          ]}
        />
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shimmer: {
    position: 'absolute',
    top: -40,
    bottom: -40,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
});
