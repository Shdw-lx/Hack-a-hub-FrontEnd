import { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Colors } from '../styles/theme';

export default function CircuitBackdrop() {
  const { width, height } = useWindowDimensions();
  const anim = useRef(new Animated.Value(0)).current;
  const nodes = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => ({
        key: `node-${index}`,
        left: (index % 4) * 22 + 8,
        top: Math.floor(index / 4) * 18 + 10,
      })),
    []
  );

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 2400, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 2400, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [anim]);

  const driftX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-20, 20],
  });

  return (
    <View pointerEvents="none" style={styles.container}>
      <Animated.View
        style={[
          styles.layer,
          {
            width,
            height,
            transform: [{ translateX: driftX }],
            opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.35] }),
          },
        ]}>
        <View style={styles.track} />
        <View style={[styles.track, styles.trackAlt]} />
        {nodes.map((node) => (
          <View key={node.key} style={[styles.node, { left: `${node.left}%`, top: `${node.top}%` }]} />
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  layer: {
    position: 'absolute',
  },
  track: {
    position: 'absolute',
    left: '10%',
    right: '10%',
    top: '35%',
    height: 1,
    backgroundColor: 'rgba(0, 255, 255, 0.25)',
  },
  trackAlt: {
    top: '60%',
    backgroundColor: 'rgba(157, 0, 255, 0.2)',
  },
  node: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.panelAccent,
  },
});
