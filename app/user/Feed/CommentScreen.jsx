import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';

import BackNavigator from '../components/BackNavigator';
import BackgroundPulse from '../components/BackgroundPulse';
import MotionView from '../components/MotionView';
import TVReveal from '../components/TVReveal';
import useResponsive from '../components/useResponsive';
import Loader from '../components/Loader';
import { useAppAlert } from '../components/AppAlertProvider';
import { addComment } from '../../../src/api/posts';
import { useAuth } from '../state/AuthContext';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function CommentScreen({ route, navigation }) {
  const [draft, setDraft] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const keyboardOffset = Platform.OS === 'ios' ? 96 : 0;
  const { contentStyle } = useResponsive();
  const { token } = useAuth();
  const { showAlert } = useAppAlert();
  const postId = route?.params?.postId ?? null;
  const post = route?.params?.post ?? null;
  const prefill = route?.params?.prefill ?? '';
  const replyTo = route?.params?.replyTo ?? null;

  useEffect(() => {
    if (typeof prefill !== 'string' || !prefill.trim()) return;
    setDraft((prev) => (prev.trim().length ? prev : prefill));
  }, [prefill]);

  const replyLabel = useMemo(() => {
    if (!replyTo) return null;
    const handle = replyTo?.handle ?? replyTo?.author ?? null;
    if (typeof handle === 'string' && handle.trim().length) return handle.trim();
    return null;
  }, [replyTo]);

  const handleBack = () => {
    if (draft.trim().length > 0) {
      setShowConfirm(true);
      return;
    }
    navigation.goBack();
  };

  const handleSubmit = async () => {
    if (!draft.trim()) {
      return;
    }
    const resolvedPostId = postId;
    if (!resolvedPostId || !token) {
      showAlert('Comment Failed', 'Missing post or auth session.');
      return;
    }
    setSubmitting(true);
    try {
      await addComment(token, resolvedPostId, { text: draft.trim() });
      setDraft('');
      navigation.goBack();
    } catch (error) {
      showAlert('Comment Failed', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveDraft = () => {
    setDraft('');
    setShowConfirm(false);
    navigation.goBack();
  };

  const handleDiscard = () => {
    setDraft('');
    setShowConfirm(false);
    navigation.goBack();
  };

  return (
    <BackNavigator onBack={handleBack} title="Write Comment" style={styles.container}>
      <BackgroundPulse />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={keyboardOffset}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={[styles.content, contentStyle]}
          keyboardShouldPersistTaps="handled">
          {post ? (
            <MotionView delay={40}>
              <View style={styles.postPreview}>
                <Text style={styles.postAuthor}>{post.author}</Text>
                <Text style={styles.postHandle}>{post.handle}</Text>
                <Text style={styles.postContent} numberOfLines={3}>
                  {post.content}
                </Text>
              </View>
            </MotionView>
          ) : null}
          <MotionView delay={120}>
            {submitting ? <Loader /> : null}
            <Text style={styles.label}>Your Comment</Text>
            {replyLabel ? (
              <View style={styles.replyChip}>
                <MaterialIcons name="reply" size={16} color={Colors.panelAccent} />
                <Text style={styles.replyChipText}>Replying to {replyLabel}</Text>
                <Pressable onPress={() => navigation.setParams({ replyTo: null, prefill: '' })}>
                  <MaterialIcons name="close" size={16} color={Colors.textSecondary} />
                </Pressable>
              </View>
            ) : null}
            <View style={styles.inputShell}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="Share your reply"
                placeholderTextColor={Colors.textSecondary}
                style={styles.input}
                multiline
                textAlignVertical="top"
              />
              <Pressable style={styles.inputAttach}>
                <MaterialIcons name="add" size={18} color={Colors.panelAccent} />
              </Pressable>
              <Pressable
                style={[styles.inputSend, !draft.trim() && styles.inputSendDisabled]}
                onPress={handleSubmit}>
                <Text style={styles.inputSendText}>Send</Text>
              </Pressable>
            </View>
          </MotionView>
        </ScrollView>
      </KeyboardAvoidingView>
      <Modal visible={showConfirm} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <TVReveal>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Save draft?</Text>
              <Text style={styles.modalSubtitle}>
                You have an unsent comment. Keep it for later or discard it.
              </Text>
              <View style={styles.modalRow}>
                <Pressable style={styles.modalButton} onPress={handleSaveDraft}>
                  <Text style={styles.modalButtonText}>Save Draft</Text>
                </Pressable>
                <Pressable style={styles.modalButtonGhost} onPress={handleDiscard}>
                  <Text style={styles.modalButtonGhostText}>Discard</Text>
                </Pressable>
              </View>
            </View>
          </TVReveal>
        </View>
      </Modal>
    </BackNavigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl + 96,
    gap: Spacing.md,
  },
  postPreview: {
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    padding: Spacing.md,
    backgroundColor: 'rgba(10, 16, 24, 0.88)',
    gap: 4,
  },
  postAuthor: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontFamily: Fonts.body,
  },
  postHandle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  postContent: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 4,
    fontFamily: Fonts.body,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
  inputShell: {
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    position: 'relative',
  },
  replyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 26, 36, 0.25)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  replyChipText: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  input: {
    minHeight: 180,
    padding: Spacing.md,
    paddingRight: 88,
    paddingBottom: 64,
    color: Colors.textPrimary,
    fontFamily: Fonts.body,
  },
  inputAttach: {
    position: 'absolute',
    left: Spacing.sm,
    bottom: Spacing.sm,
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.6)',
  },
  inputSend: {
    position: 'absolute',
    right: Spacing.sm,
    bottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.secondary,
    borderRadius: 12,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  inputSendDisabled: {
    borderColor: Colors.border,
    opacity: 0.5,
  },
  inputSendText: {
    color: Colors.secondary,
    textTransform: 'uppercase',
    fontSize: 12,
    letterSpacing: 1,
    fontFamily: Fonts.display,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 12, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    width: '100%',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(8, 20, 28, 0.96)',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  modalTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontFamily: Fonts.display,
  },
  modalSubtitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  modalRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  modalButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.panelAccent,
    borderRadius: Radius.sm,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.45)',
  },
  modalButtonGhost: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    backgroundColor: 'rgba(10, 16, 24, 0.4)',
  },
  modalButtonText: {
    color: Colors.panelAccent,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
  modalButtonGhostText: {
    color: Colors.textSecondary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
});
