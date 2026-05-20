import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { formatDate } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

const TYPE_CONFIG = {
  urgent: { icon: 'alert-circle', color: Colors.error,   bg: Colors.error   + '15', label: 'Urgent'     },
  event:  { icon: 'calendar',     color: Colors.accent,  bg: Colors.accent  + '15', label: 'Événement'  },
  info:   { icon: 'information-circle', color: Colors.primary, bg: Colors.primary + '15', label: 'Info' },
};

export default function AnnouncementCard({ item, index = 0 }) {
  const config = TYPE_CONFIG[item.type] ?? TYPE_CONFIG.info;

  return (
    <Animated.View entering={FadeInDown.delay(index * 60).springify()}>
      <TouchableOpacity style={[styles.card, { borderLeftColor: config.color }]} activeOpacity={0.8}>
        <View style={[styles.iconCircle, { backgroundColor: config.bg }]}>
          <Ionicons name={config.icon} size={20} color={config.color} />
        </View>
        <View style={styles.content}>
          <View style={styles.topRow}>
            <View style={[styles.typePill, { backgroundColor: config.bg }]}>
              <Text style={[styles.typeLabel, { color: config.color }]}>{config.label}</Text>
            </View>
            <Text style={styles.date}>{formatDate(item.created_at)}</Text>
          </View>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.content_text} numberOfLines={3}>{item.content}</Text>
          {item.profiles && (
            <Text style={styles.author}>Par {item.profiles.full_name}</Text>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: Spacing.radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderLeftWidth: 3,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
    ...Spacing.shadow.sm,
  },
  iconCircle: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  content: { flex: 1, gap: 4 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  typePill: {
    paddingHorizontal: Spacing.sm, paddingVertical: 2,
    borderRadius: Spacing.radius.full,
  },
  typeLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 10 },
  date: { fontFamily: 'Inter_400Regular', fontSize: 10, color: Colors.textMuted },
  title: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: Typography.sizes.base,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  content_text: {
    fontFamily: 'Inter_400Regular',
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  author: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: Colors.textMuted,
  },
});
