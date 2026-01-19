import {
  Image,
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
import MotionView from '../components/MotionView';
import BackgroundPulse from '../components/BackgroundPulse';
import useResponsive from '../components/useResponsive';
import Loader from '../components/Loader';
import { useAppAlert } from '../components/AppAlertProvider';
import { useAuth } from '../state/AuthContext';
import { uploadImage } from '../../../src/api/upload';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function EditProfileScreen({ onSave, onCancel }) {
  const { profile, saveProfile, profileLoading, token } = useAuth();
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [githubUsername, setGithubUsername] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [stackTags, setStackTags] = useState([]);
  const [stackInput, setStackInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [localAvatar, setLocalAvatar] = useState(null);
  const { contentStyle } = useResponsive();
  const { showAlert } = useAppAlert();

  useEffect(() => {
    if (!profile) {
      return;
    }
    setUsername(profile.username ?? '');
    setBio(profile.bio ?? '');
    setGithubUsername(profile.githubUsername ?? '');
    setPhotoURL(profile.photoURL ?? '');
    setLocalAvatar(profile.photoURL ?? null);
    setStackTags(Array.isArray(profile.stackConfirmed) ? profile.stackConfirmed : []);
  }, [profile]);

  const addStackTags = (raw) => {
    const candidates = raw
      .split(/[,#\s]+/)
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    if (!candidates.length) {
      return;
    }
    setStackTags((prev) => {
      const set = new Set(prev);
      candidates.forEach((tag) => set.add(tag));
      return Array.from(set).slice(0, 20);
    });
  };

  const handleTagSubmit = () => {
    if (!stackInput.trim()) {
      return;
    }
    addStackTags(stackInput);
    setStackInput('');
  };

  const removeTag = (tag) => {
    setStackTags((prev) => prev.filter((item) => item !== tag));
  };

  const handleSave = async () => {
    const payload = {
      username: username.trim(),
      bio: bio.trim(),
      githubUsername: githubUsername.trim(),
      photoURL: photoURL.trim(),
      stackConfirmed: stackTags,
    };
    const updated = await saveProfile(payload);
    if (!updated) {
      showAlert('Update Failed', 'Please try again.');
      return;
    }
    showAlert('Profile Updated', 'Changes saved successfully.', { type: 'success' });
    onSave?.(updated);
  };

  const handlePickAvatar = async () => {
    try {
      if (!token) {
        showAlert('Upload Failed', 'Missing auth session.');
        return;
      }
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          showAlert('Permission Needed', 'Allow photo access to pick an avatar.');
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.55,
        allowsEditing: true,
        aspect: [1, 1],
        base64: Platform.OS === 'web',
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const asset = result.assets[0];
      setLocalAvatar(asset.uri);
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
      setPhotoURL(url);
      setLocalAvatar(url);
    } catch (error) {
      showAlert('Upload Failed', error?.message ?? 'Upload failed.');
    } finally {
      setUploadProgress(0);
      setUploading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <BackgroundPulse />
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, contentStyle]}
        keyboardShouldPersistTaps="handled">
        <MotionView delay={40}>
          <FormShell title="Edit Profile" subtitle="Sync your public identity">
            {profileLoading ? <Loader /> : null}
            {uploading ? (
              <View style={styles.uploadRow}>
                <Loader />
                <Text style={styles.uploadText}>
                  Uploading{uploadProgress ? ` ${uploadProgress}%` : ''}
                </Text>
              </View>
            ) : null}
            <Pressable style={styles.avatarPicker} onPress={handlePickAvatar}>
              {localAvatar ? (
                <Image source={{ uri: localAvatar }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarPlaceholder}>Add Avatar</Text>
              )}
            </Pressable>
            <InputField label="Username" value={username} onChangeText={setUsername} />
            <View style={styles.bioBlock}>
              <Text style={styles.bioLabel}>Bio</Text>
              <View style={styles.bioShell}>
                <TextInput
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Share your bio"
                  placeholderTextColor={Colors.textSecondary}
                  style={styles.bioInput}
                  multiline
                  textAlignVertical="top"
                />
              </View>
            </View>
            <InputField
              label="GitHub"
              value={githubUsername}
              onChangeText={setGithubUsername}
            />
            <View style={styles.tagsBlock}>
              <Text style={styles.tagsLabel}>Stack Tags</Text>
              <View style={styles.tagsWrap}>
                {stackTags.map((tag) => (
                  <Pressable key={tag} onPress={() => removeTag(tag)} style={styles.tagPill}>
                    <Text style={styles.tagText}>#{tag}</Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.tagInputShell}>
                <TextInput
                  value={stackInput}
                  onChangeText={setStackInput}
                  placeholder="Add stack tag"
                  placeholderTextColor={Colors.textSecondary}
                  style={styles.tagInput}
                  onSubmitEditing={handleTagSubmit}
                  returnKeyType="done"
                />
                <Pressable style={styles.tagAdd} onPress={handleTagSubmit}>
                  <Text style={styles.tagAddText}>Add</Text>
                </Pressable>
              </View>
            </View>
            <NeonButton label="Save Changes" onPress={handleSave} disabled={uploading} />
          </FormShell>
        </MotionView>
        <Pressable style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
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
  bioBlock: {
    gap: Spacing.xs,
  },
  bioLabel: {
    color: Colors.panelAccent,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: Fonts.display,
  },
  bioShell: {
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: Colors.panel,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  bioInput: {
    minHeight: 140,
    color: Colors.textPrimary,
    fontFamily: Fonts.body,
    fontSize: 14,
  },
  cancelButton: {
    alignItems: 'center',
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    backgroundColor: 'rgba(10, 16, 24, 0.4)',
  },
  cancelText: {
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    fontSize: 12,
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
  avatarPicker: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 26, 36, 0.6)',
    paddingVertical: Spacing.md,
  },
  avatarImage: {
    width: 84,
    height: 84,
    borderRadius: 42,
  },
  avatarPlaceholder: {
    color: Colors.panelAccent,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: Fonts.display,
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
