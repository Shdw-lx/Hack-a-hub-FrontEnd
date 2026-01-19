import { Image, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function PostCard({ author, time, content, tags, likes, comments, image }) {
  return (
    <View style={styles.card}>
      <View style={styles.inner}>
        <View style={styles.header}>
          <Text style={styles.author}>{author}</Text>
          <Text style={styles.time}>{time}</Text>
        </View>
        <Text style={styles.content} numberOfLines={3}>
          {content}
        </Text>
        {image ? <Image source={image} style={styles.image} /> : null}
        <View style={styles.tagRow}>
          {tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
        <View style={styles.footer}>
          <Text style={styles.meta}>{likes} likes</Text>
          <Text style={styles.meta}>{comments} comments</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(16, 22, 30, 0.72)',
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelAccent,
    padding: Spacing.md,
    gap: Spacing.sm,
    shadowColor: Colors.panelAccent,
    shadowOpacity: 0.28,
    shadowRadius: 14,
  },
  inner: {
    gap: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  author: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.body,
  },
  time: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  content: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.body,
  },
  image: {
    width: '100%',
    height: 160,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  tag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceGlow,
  },
  tagText: {
    color: Colors.secondary,
    fontSize: 11,
    fontFamily: Fonts.display,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  meta: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
});
