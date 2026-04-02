import { createContext, useContext, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import { Colors, Fonts, Radius, Spacing } from '../styles/theme';

const AppAlertContext = createContext(null);

export function AppAlertProvider({ children }) {
  const [state, setState] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'error',
  });
  const timerRef = useRef(null);

  const normalizeText = (value) => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  };

  const showAlert = (title, message, options = {}) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setState({
      visible: true,
      title: normalizeText(title) || 'Alert',
      message: normalizeText(message),
      type: options.type ?? 'error',
    });
    const duration = typeof options.duration === 'number' ? options.duration : 2800;
    if (duration > 0) {
      timerRef.current = setTimeout(() => {
        hideAlert();
      }, duration);
    }
  };

  const hideAlert = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setState((prev) => ({ ...prev, visible: false }));
  };

  const value = useMemo(() => ({ showAlert, hideAlert }), []);

  return (
    <AppAlertContext.Provider value={value}>
      {children}
      <Modal transparent visible={state.visible} animationType="fade">
        <Pressable style={styles.backdrop} onPress={hideAlert}>
          <View style={[styles.card, styles.cardByType[state.type]]}>
            <View style={styles.header}>
              <View style={[styles.iconWrap, styles.iconWrapByType[state.type]]}>
                <MaterialIcons
                  name={ICON_BY_TYPE[state.type]}
                  size={22}
                  color={styles.iconColorByType[state.type].color}
                />
              </View>
              <Text style={[styles.title, styles.titleByType[state.type]]}>
                {state.title}
              </Text>
            </View>
            {state.message ? (
              <Text style={styles.message}>{state.message}</Text>
            ) : null}
            <Pressable style={[styles.dismiss, styles.dismissByType[state.type]]} onPress={hideAlert}>
              <Text style={[styles.dismissText, styles.dismissTextByType[state.type]]}>
                Dismiss
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </AppAlertContext.Provider>
  );
}

export function useAppAlert() {
  const context = useContext(AppAlertContext);
  if (!context) {
    throw new Error('useAppAlert must be used within AppAlertProvider');
  }
  return context;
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
    maxWidth: 420,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 64, 64, 0.6)',
    backgroundColor: 'rgba(12, 18, 26, 0.98)',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  cardByType: {
    error: {
      borderColor: 'rgba(255, 64, 64, 0.6)',
    },
    success: {
      borderColor: 'rgba(90, 220, 255, 0.6)',
    },
    info: {
      borderColor: 'rgba(116, 176, 255, 0.6)',
    },
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 64, 64, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(60, 12, 12, 0.6)',
  },
  iconWrapByType: {
    error: {
      borderColor: 'rgba(255, 64, 64, 0.6)',
      backgroundColor: 'rgba(60, 12, 12, 0.6)',
    },
    success: {
      borderColor: 'rgba(90, 220, 255, 0.6)',
      backgroundColor: 'rgba(8, 28, 36, 0.6)',
    },
    info: {
      borderColor: 'rgba(116, 176, 255, 0.6)',
      backgroundColor: 'rgba(10, 20, 40, 0.6)',
    },
  },
  title: {
    color: Colors.accent,
    fontSize: 16,
    fontFamily: Fonts.title,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  titleByType: {
    error: {
      color: Colors.accent,
    },
    success: {
      color: Colors.panelAccent,
    },
    info: {
      color: Colors.secondary,
    },
  },
  message: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  dismiss: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(255, 64, 64, 0.6)',
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  dismissText: {
    color: Colors.accent,
    textTransform: 'uppercase',
    fontSize: 11,
    letterSpacing: 0.8,
    fontFamily: Fonts.display,
  },
  dismissByType: {
    error: {
      borderColor: 'rgba(255, 64, 64, 0.6)',
    },
    success: {
      borderColor: 'rgba(90, 220, 255, 0.6)',
    },
    info: {
      borderColor: 'rgba(116, 176, 255, 0.6)',
    },
  },
  dismissTextByType: {
    error: {
      color: Colors.accent,
    },
    success: {
      color: Colors.panelAccent,
    },
    info: {
      color: Colors.secondary,
    },
  },
  iconColorByType: {
    error: {
      color: Colors.accent,
    },
    success: {
      color: Colors.panelAccent,
    },
    info: {
      color: Colors.secondary,
    },
  },
});

const ICON_BY_TYPE = {
  error: 'warning',
  success: 'check-circle',
  info: 'info',
};
