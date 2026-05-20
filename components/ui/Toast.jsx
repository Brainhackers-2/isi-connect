import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useUIStore } from '../../store/uiStore';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

const TYPE_CONFIG = {
  success: { icon: 'checkmark-circle', color: Colors.success, bg: '#0F2E22' },
  error:   { icon: 'alert-circle',     color: Colors.error,   bg: '#2E0F0F' },
  warning: { icon: 'warning',          color: Colors.warning,  bg: '#2E2008' },
  info:    { icon: 'information-circle', color: Colors.primary, bg: '#0A1929' },
};

export default function Toast() {
  const toast = useUIStore((s) => s.toast);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (toast) {
      const type = toast.type ?? 'info';
      if (type === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (type === 'error')   Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, [toast?.id]);

  if (!toast) return null;

  const config = TYPE_CONFIG[toast.type] ?? TYPE_CONFIG.info;

  return (
    <Animated.View
      key={toast.id}
      entering={FadeInDown.springify().damping(16)}
      exiting={FadeOutUp.duration(250)}
      style={[
        styles.container,
        { top: insets.top + 12, backgroundColor: config.bg, borderColor: config.color + '50' },
      ]}
    >
      <Ionicons name={config.icon} size={20} color={config.color} />
      <Text style={[styles.message, { color: config.color }]}>{toast.message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: Spacing.base,
    right: Spacing.base,
    zIndex: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderRadius: Spacing.radius.lg,
    borderWidth: 1,
    ...Spacing.shadow.md,
  },
  message: {
    flex: 1,
    fontFamily: Typography.fonts.bodyMedium,
    fontSize: Typography.sizes.sm,
  },
});
