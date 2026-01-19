import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function AttachmentMenu({
  visible,
  bottomOffset,
  onClose,
  onPickImage,
  onPickCamera,
  onPickDocument,
}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: visible ? 1 : 0,
      speed: 18,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  }, [anim, visible]);

  if (!visible) {
    return null;
  }

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <Pressable style={styles.backdrop} onPress={onClose} />
      <Animated.View
        style={[
          styles.menu,
          {
            bottom: bottomOffset,
            opacity: anim,
            transform: [
              {
                translateY: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [12, 0],
                }),
              },
              {
                scaleY: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.85, 1],
                }),
              },
            ],
          },
        ]}>
        <View style={styles.scanLine} />
        <Text style={styles.title}>Transmission Options</Text>
        <View style={styles.row}>
          <Pressable style={styles.item} onPress={onPickImage}>
            <MaterialIcons name="image" size={20} color={Colors.panelAccent} />
            <Text style={styles.label}>Image</Text>
          </Pressable>
          <Pressable style={styles.item} onPress={onPickCamera}>
            <MaterialIcons name="photo-camera" size={20} color={Colors.panelAccent} />
            <Text style={styles.label}>Camera</Text>
          </Pressable>
          <Pressable style={styles.item} onPress={onPickDocument}>
            <MaterialIcons name="attach-file" size={20} color={Colors.panelAccent} />
            <Text style={styles.label}>Document</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
  menu: {
    marginHorizontal: Spacing.lg,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(8, 20, 28, 0.95)',
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
  scanLine: {
    height: 2,
    backgroundColor: Colors.panelAccent,
    opacity: 0.3,
    marginBottom: Spacing.sm,
    borderRadius: 2,
  },
  title: {
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 11,
    marginBottom: Spacing.sm,
    fontFamily: Fonts.display,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  item: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.2)',
    borderRadius: Radius.sm,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(10, 26, 36, 0.35)',
  },
  label: {
    color: Colors.panelAccent,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
});
