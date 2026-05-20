import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import Button from './Button';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

export default function EmptyState({ icon, title, subtitle, actionLabel, onAction }) {
  return (
    <Animated.View entering={FadeIn.delay(200)} style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon ?? 'folder-open-outline'} size={48} color={Colors.textMuted} />
      </View>
      <Text style={styles.title}>{title ?? 'Rien ici pour l\'instant'}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      {actionLabel && onAction && (
        <Button
          label={actionLabel}
          onPress={onAction}
          style={{ marginTop: Spacing.md, width: 'auto', paddingHorizontal: Spacing.xl }}
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxxl,
    gap: Spacing.md,
  },
  iconCircle: {
    width: 96, height: 96,
    borderRadius: 32,
    backgroundColor: Colors.surface,
    borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  title: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: Typography.sizes.md,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
