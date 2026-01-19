import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function InputField({ label, placeholder, value, onChangeText, secureTextEntry }) {
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.fieldShell}>
        <View style={styles.fieldMarker} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.textSecondary}
          secureTextEntry={secureTextEntry}
          style={styles.input}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xs,
  },
  label: {
    color: Colors.panelAccent,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: Fonts.display,
  },
  fieldShell: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.panel,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
  },
  fieldMarker: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.panelAccent,
    marginLeft: Spacing.sm,
    marginRight: Spacing.sm,
    opacity: 0.8,
  },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    paddingVertical: Spacing.sm,
    paddingRight: Spacing.md,
    fontSize: 14,
    fontFamily: Fonts.body,
  },
});
