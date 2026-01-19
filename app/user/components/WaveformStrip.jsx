import { StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '../styles/theme';

const bars = [6, 12, 8, 16, 10, 18, 9, 14, 7, 12];

export default function WaveformStrip({ variant = 'default' }) {
  const tint = variant === 'user' ? Colors.secondary : Colors.panelAccent;
  return (
    <View style={styles.row}>
      {bars.map((height, index) => (
        <View
          key={`bar-${index}`}
          style={[
            styles.bar,
            {
              height,
              backgroundColor: tint,
              opacity: 0.55 + (index % 3) * 0.12,
            },
          ]}
        />
      ))}
      <View style={[styles.pulse, { backgroundColor: tint }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  bar: {
    width: 4,
    borderRadius: Radius.sm,
  },
  pulse: {
    width: 2,
    height: 14,
    borderRadius: Radius.sm,
    marginLeft: Spacing.xs,
  },
});
