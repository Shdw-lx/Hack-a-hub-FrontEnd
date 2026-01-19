import { useEffect } from 'react';
import { BackHandler, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import { Colors, Fonts, Spacing } from '../styles/theme';

export default function BackNavigator({ onBack, title, children, style }) {
  useEffect(() => {
    if (Platform.OS !== 'android') {
      return undefined;
    }

    const handler = () => {
      if (onBack) {
        onBack();
        return true;
      }
      return false;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', handler);
    return () => subscription.remove();
  }, [onBack]);

  const showHeader =
    Platform.OS === 'ios' ||
    Platform.OS === 'web' ||
    Platform.OS === 'macos' ||
    Platform.OS === 'windows';

  return (
    <View style={style}>
      {showHeader && Platform.OS !== 'android' ? (
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={onBack}>
            <MaterialIcons name="arrow-back" size={18} color={Colors.panelAccent} />
          </Pressable>
          {title ? <Text style={styles.title}>{title}</Text> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.6)',
  },
  title: {
    color: Colors.secondary,
    fontSize: 18,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    textShadowColor: Colors.panelAccent,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10,
  },
});
