import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '../styles/theme';

export default function Loader() {
  return (
    <View style={styles.container}>
      <ActivityIndicator color={Colors.secondary} size="small" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.sm,
  },
});
