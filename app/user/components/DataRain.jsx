import { useEffect, useMemo, useRef } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, Text, View } from 'react-native';

import { Colors } from '../styles/theme';

const glyphs = ['01010101', '10100101', '01101001', '01011010'];

export default function DataRain({ count = 18 }) {
  const { height } = Dimensions.get('window');
  const drops = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({
        key: `drop-${index}`,
        left: Math.random() * 100,
        delay: Math.random() * 700,
        duration: 2200 + Math.random() * 1800,
        size: 10 + Math.random() * 6,
        opacity: 0.28 + Math.random() * 0.25,
        text: glyphs[index % glyphs.length],
      })),
    [count]
  );

  const anims = useRef(drops.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const loops = anims.map((anim, index) =>
      Animated.loop(
        Animated.timing(anim, {
          toValue: 1,
          duration: drops[index].duration,
          delay: drops[index].delay,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      )
    );

    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
  }, [anims, drops]);

  return (
    <View pointerEvents="none" style={styles.container}>
      {drops.map((drop, index) => (
        <Animated.View
          key={drop.key}
          style={[
            styles.drop,
            {
              left: `${drop.left}%`,
              opacity: drop.opacity,
              transform: [
                {
                  translateY: anims[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: [-height * 0.4, height * 1.1],
                  }),
                },
              ],
            },
          ]}>
          <Text style={[styles.text, { fontSize: drop.size }]}>{drop.text}</Text>
          <Text style={[styles.text, { fontSize: drop.size }]}>
            {glyphs[(index + 1) % glyphs.length]}
          </Text>
          <Text style={[styles.text, { fontSize: drop.size }]}>{drop.text}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  drop: {
    position: 'absolute',
    top: 0,
  },
  text: {
    color: Colors.secondary,
    opacity: 0.75,
    letterSpacing: 1,
    lineHeight: 18,
  },
});
