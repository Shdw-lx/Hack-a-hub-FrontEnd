import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useEffect, useState } from 'react';

import InputField from '../components/InputField';
import NeonButton from '../components/NeonButton';
import FormShell from '../components/FormShell';
import BackNavigator from '../components/BackNavigator';
import MotionView from '../components/MotionView';
import BackgroundPulse from '../components/BackgroundPulse';
import useResponsive from '../components/useResponsive';
import Loader from '../components/Loader';
import { useAppAlert } from '../components/AppAlertProvider';
import { searchUsers } from '../../../src/api/users';
import { startConversation } from '../../../src/api/chat';
import { useAuth } from '../state/AuthContext';
import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

export default function NewChatScreen({ onBack, navigation }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const { contentStyle } = useResponsive();
  const { token } = useAuth();
  const { showAlert } = useAppAlert();
  const hasSuggestions = suggestions.length > 0;

  useEffect(() => {
    if (!token) {
      return;
    }
    const trimmed = query.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }

    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchUsers(token, trimmed);
        const items = Array.isArray(data) ? data : data?.data ?? [];
        setSuggestions(items);
      } catch (error) {
        showAlert('Search Failed', error.message);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [query, token]);

  const handleStart = async (user) => {
    if (!token || !user?.uid) {
      return;
    }
    setLoading(true);
    try {
      const data = await startConversation(token, user.uid);
      const chatId = data?.chatId ?? data?.id ?? data?.data?.chatId;
      if (chatId) {
        navigation.navigate('ChatRoom', {
          chatId,
          receiver: {
            uid: user.uid,
            name: user.username,
            avatar: user.photoURL,
          },
        });
      } else {
        showAlert('Chat Failed', 'No conversation id returned.');
      }
    } catch (error) {
      showAlert('Chat Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <BackNavigator onBack={onBack} style={styles.container}>
      <BackgroundPulse />
      <ScrollView style={styles.container} contentContainerStyle={[styles.content, contentStyle]}>
        <MotionView delay={40}>
          <FormShell title="New Chat" subtitle="Find a developer">
            {loading ? <Loader /> : null}
            <InputField
              label="Search"
              placeholder="Search username"
              value={query}
              onChangeText={setQuery}
            />
          </FormShell>
        </MotionView>
        <View style={styles.list}>
          {hasSuggestions ? (
            suggestions.map((user, index) => (
              <MotionView key={user.uid ?? user.id} delay={120 + index * 70}>
                <View style={styles.card}>
                  <Text style={styles.name}>{user.username ?? user.name ?? 'User'}</Text>
                  <Text style={styles.handle}>
                    @{user.username ?? user.name ?? 'user'}
                  </Text>
                  <NeonButton label="Start" onPress={() => handleStart(user)} />
                </View>
              </MotionView>
            ))
          ) : (
            <MotionView delay={120}>
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>No suggestions</Text>
                <Text style={styles.emptyText}>Search to find someone to message.</Text>
              </View>
            </MotionView>
          )}
        </View>
      </ScrollView>
    </BackNavigator>
  );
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
  list: {
    gap: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  name: {
    color: Colors.textPrimary,
    fontFamily: Fonts.body,
  },
  handle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  emptyCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.panelBorder,
    backgroundColor: 'rgba(10, 16, 24, 0.8)',
    padding: Spacing.xl,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 12,
    textAlign: 'center',
    fontFamily: Fonts.body,
  },
});
