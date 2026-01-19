import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import NeonButton from './NeonButton';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function AppTourModal({
  visible,
  onClose,
  onDone,
  title = 'Quick Tour',
  items,
  doneLabel = 'Got It',
}) {
  const resolvedItems =
    Array.isArray(items) && items.length
      ? items
      : [
          {
            icon: 'rocket',
            title: 'Feed',
            text: 'Glow posts, open details, and tap an author to start a chat.',
          },
          {
            icon: 'add-circle-outline',
            title: 'Create',
            text: 'Use the + to create a post drop (tags required).',
          },
          {
            icon: 'terminal',
            title: 'Terminal',
            text: 'Your signals: important updates, milestones, and events.',
          },
        ];

  return (
    <Modal transparent visible={visible} animationType="fade">
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => {}}>
          <View style={styles.header}>
            <View style={styles.iconWrap}>
              <MaterialIcons name="tips-and-updates" size={22} color={Colors.panelAccent} />
            </View>
            <Text style={styles.title}>{title}</Text>
          </View>
          <View style={styles.list}>
            {resolvedItems.map((item, index) => (
              <TourRow
                key={`${item.title ?? 'tour'}-${index}`}
                icon={item.icon}
                title={item.title}
                text={item.text}
              />
            ))}
          </View>
          <View style={styles.actions}>
            <NeonButton label={doneLabel} onPress={onDone} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function TourRow({ icon, title, text }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <MaterialIcons name={icon} size={18} color={Colors.panelAccent} />
      </View>
      <View style={styles.rowBody}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowText}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 8, 12, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 520,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(12, 18, 26, 0.98)',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(8, 28, 36, 0.6)',
  },
  title: {
    color: Colors.panelAccent,
    fontSize: 16,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  list: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'flex-start',
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(90, 220, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.35)',
  },
  rowBody: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontFamily: Fonts.display,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  rowText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
    lineHeight: 18,
  },
  actions: {
    marginTop: Spacing.md,
  },
});
