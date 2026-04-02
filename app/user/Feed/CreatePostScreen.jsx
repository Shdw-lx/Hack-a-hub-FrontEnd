import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useEffect, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';

import InputField from '../components/InputField';
import NeonButton from '../components/NeonButton';
import FormShell from '../components/FormShell';
import BackNavigator from '../components/BackNavigator';
import MotionView from '../components/MotionView';
import BackgroundPulse from '../components/BackgroundPulse';
import useResponsive from '../components/useResponsive';
import Loader from '../components/Loader';
import { useAppAlert } from '../components/AppAlertProvider';
import { createPost } from '../../../src/api/posts';
import { uploadImage } from '../../../src/api/upload';
import { useAuth } from '../state/AuthContext';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function CreatePostScreen({ onBack, postType = 'text', navigation }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const [imageURL, setImageURL] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const { token } = useAuth();
  const { showAlert } = useAppAlert();
  const isMedia = postType === 'media';
  const { contentStyle } = useResponsive();
  const keyboardOffset = Platform.OS === 'ios' ? 96 : 0;

  useEffect(() => {
    const showEvent = Platform.OS === 'android' ? 'keyboardDidShow' : 'keyboardWillShow';
    const hideEvent = Platform.OS === 'android' ? 'keyboardDidHide' : 'keyboardWillHide';
    const show = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates?.height ?? 0);
    });
    const hide = Keyboard.addListener(hideEvent, () => setKeyboardHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const addTags = (raw) => {
    const candidates = raw
      .split(/[,#\s]+/)
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    if (!candidates.length) {
      return;
    }
    setTags((prev) => {
      const set = new Set(prev);
      candidates.forEach((tag) => set.add(tag));
      return Array.from(set).slice(0, 12);
    });
  };

  const handleTagSubmit = () => {
    if (!tagInput.trim()) {
      return;
    }
    addTags(tagInput);
    setTagInput('');
  };

  const removeTag = (tag) => {
    setTags((prev) => prev.filter((item) => item !== tag));
  };

  const handlePublish = async () => {
    if (!token) {
      showAlert('Publish Failed', 'Missing auth session.');
      return;
    }

    if (!title.trim() || !description.trim()) {
      showAlert('Publish Failed', 'Add a title and description.');
      return;
    }

    if (!tags.length) {
      showAlert('Publish Failed', 'Add at least one tag.');
      return;
    }

    if (isMedia && !imageURL.trim()) {
      showAlert('Publish Failed', 'Upload an image for a media post.');
      return;
    }

    const tagString = tags.length ? `\n\n${tags.map((tag) => `#${tag}`).join(' ')}` : '';
    const text = `${title.trim()}\n\n${description.trim()}${tagString}`;
    const payload = {
      text,
      imageURL: isMedia && imageURL.trim() ? imageURL.trim() : null,
    };

    setLoading(true);
    try {
      await createPost(token, payload);
      showAlert('Post Published', 'Your post is live.', { type: 'success' });
      navigation?.navigate({
        name: 'Feed',
        params: { refreshToken: Date.now() },
        merge: true,
      });
    } catch (error) {
      showAlert('Publish Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePickImage = async () => {
    try {
      if (!token) {
        showAlert('Upload Failed', 'Missing auth session.');
        return;
      }
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          showAlert('Permission Needed', 'Allow photo access to pick an image.');
          return;
        }
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.55,
        allowsEditing: true,
        base64: Platform.OS === 'web',
      });
      if (result.canceled || !result.assets?.length) {
        return;
      }
      const asset = result.assets[0];
      const mimeType = asset.mimeType || inferMimeType(asset.uri) || 'image/jpeg';
      const base64 =
        asset.base64 ||
        (Platform.OS !== 'web' && asset.uri
          ? await FileSystem.readAsStringAsync(asset.uri, {
              encoding: 'base64',
            })
          : null);
      const dataUrl = base64 ? `data:${mimeType};base64,${base64}` : null;
      if (!dataUrl) {
        showAlert('Upload Failed', 'Unable to read image data.');
        return;
      }

      setUploading(true);
      setUploadProgress(0);
      const data = await uploadImage(token, dataUrl, {
        onProgress: (value) => setUploadProgress(value),
      });
      const url = data?.url ?? data?.secure_url ?? '';
      setImageURL(url);
    } catch (error) {
      showAlert('Upload Failed', error?.message ?? 'Upload failed.');
    } finally {
      setUploadProgress(0);
      setUploading(false);
    }
  };

  return (
    <BackNavigator onBack={onBack} style={styles.container}>
      <BackgroundPulse />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={keyboardOffset}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={[
            styles.content,
            contentStyle,
            { paddingBottom: Spacing.lg + (Platform.OS === 'android' ? keyboardHeight : 0) },
          ]}
          keyboardShouldPersistTaps="handled">
          <MotionView delay={40}>
            <FormShell
              title="Create Post"
              subtitle={isMedia ? 'Add a media drop' : 'Broadcast to the grid'}>
              {loading ? <Loader /> : null}
              {uploading ? (
                <View style={styles.uploadRow}>
                  <Loader />
                  <Text style={styles.uploadText}>
                    Uploading{uploadProgress ? ` ${uploadProgress}%` : ''}
                  </Text>
                </View>
              ) : null}
              <InputField
                label="Title"
                placeholder="Add a title"
                value={title}
                onChangeText={setTitle}
              />
              <View style={styles.tagsBlock}>
                <Text style={styles.tagsLabel}>Tags</Text>
                <View style={styles.tagsWrap}>
                  {tags.map((tag) => (
                    <Pressable key={tag} onPress={() => removeTag(tag)} style={styles.tagPill}>
                      <Text style={styles.tagText}>#{tag}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
              <View style={styles.descriptionBlock}>
                <Text style={styles.descriptionLabel}>Description</Text>
                <View style={styles.descriptionShell}>
                  <TextInput
                    value={description}
                    onChangeText={setDescription}
                    placeholder="Share your update"
                    placeholderTextColor={Colors.textSecondary}
                    style={styles.descriptionInput}
                    multiline
                    textAlignVertical="top"
                  />
                </View>
              </View>
              <View style={styles.tagInputShell}>
                <TextInput
                  value={tagInput}
                  onChangeText={setTagInput}
                  placeholder="Add a tag and press enter"
                  placeholderTextColor={Colors.textSecondary}
                  style={styles.tagInput}
                  onSubmitEditing={handleTagSubmit}
                  returnKeyType="done"
                />
                <Pressable style={styles.tagAdd} onPress={handleTagSubmit}>
                  <Text style={styles.tagAddText}>Add</Text>
                </Pressable>
              </View>
              {isMedia ? (
                <View style={styles.mediaBlock}>
                  <Text style={styles.mediaLabel}>Media</Text>
                  <Pressable style={styles.mediaButton} onPress={handlePickImage}>
                    <Text style={styles.mediaButtonText}>
                      {imageURL ? 'Replace Image' : 'Upload Image'}
                    </Text>
                  </Pressable>
                  {imageURL ? (
                    <Image source={{ uri: imageURL }} style={styles.mediaPreview} />
                  ) : null}
                </View>
              ) : null}
              <NeonButton label="Publish" onPress={handlePublish} />
            </FormShell>
          </MotionView>
        </ScrollView>
      </KeyboardAvoidingView>
    </BackNavigator>
  );
}

function inferMimeType(uri = '') {
  const lower = uri.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.heic')) return 'image/heic';
  if (lower.endsWith('.heif')) return 'image/heif';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  tagsBlock: {
    gap: Spacing.xs,
  },
  tagsLabel: {
    color: Colors.panelAccent,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: Fonts.display,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  tagPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: Colors.surfaceGlow,
  },
  tagText: {
    color: Colors.secondary,
    fontSize: 11,
    fontFamily: Fonts.display,
  },
  descriptionBlock: {
    gap: Spacing.xs,
  },
  descriptionLabel: {
    color: Colors.panelAccent,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: Fonts.display,
  },
  descriptionShell: {
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: Colors.panel,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  descriptionInput: {
    minHeight: 160,
    color: Colors.textPrimary,
    fontFamily: Fonts.body,
    fontSize: 14,
  },
  tagInputShell: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: Colors.panel,
  },
  tagInput: {
    flex: 1,
    color: Colors.textPrimary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    fontFamily: Fonts.body,
  },
  tagAdd: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderLeftWidth: 1,
    borderLeftColor: Colors.panelBorder,
  },
  tagAddText: {
    color: Colors.panelAccent,
    textTransform: 'uppercase',
    fontSize: 11,
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
  mediaBlock: {
    gap: Spacing.xs,
  },
  mediaLabel: {
    color: Colors.panelAccent,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: Fonts.display,
  },
  mediaButton: {
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    backgroundColor: 'rgba(10, 26, 36, 0.4)',
  },
  mediaButtonText: {
    color: Colors.panelAccent,
    textTransform: 'uppercase',
    fontSize: 12,
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
  mediaPreview: {
    width: '100%',
    height: 180,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
  },
  uploadRow: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  uploadText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
});
