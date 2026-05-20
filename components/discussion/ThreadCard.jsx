import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Avatar from '../ui/Avatar';
import { formatDate } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

export default function ThreadCard({ item, onPress, index = 0 }) {
  const msgCount = item.messages?.[0]?.count ?? 0;

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
      <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={onPress}>
        <Avatar
          uri={item.profiles?.avatar_url}
          name={item.profiles?.full_name}
          size={44}
        />
        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
            {item.is_pinned && (
              <Ionicons name="pin" size={14} color={Colors.accent} style={{ marginLeft: 4 }} />
            )}
          </View>
          <View style={styles.meta}>
            <View style={styles.filierePill}>
              <Text style={styles.filiereText}>{item.profiles?.filiere ?? 'ISI'}</Text>
            </View>
            <Text style={styles.date}>{formatDate(item.updated_at)}</Text>
          </View>
          <View style={styles.footer}>
            <Ionicons name="chatbubble-outline" size={12} color={Colors.textMuted} />
            <Text style={styles.msgCount}>{msgCount} message{msgCount !== 1 ? 's' : ''}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Spacing.radius.lg,
    padding: Spacing.md, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border, gap: Spacing.md,
    ...Spacing.shadow.sm,
  },
  content: { flex: 1, gap: 5 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start' },
  title: {
    flex: 1, fontFamily: 'Inter_600SemiBold',
    fontSize: Typography.sizes.base, color: Colors.textPrimary, lineHeight: 20,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  filierePill: {
    backgroundColor: Colors.accent + '20', paddingHorizontal: Spacing.sm, paddingVertical: 2,
    borderRadius: Spacing.radius.full,
  },
  filiereText: { fontFamily: 'Inter_600SemiBold', fontSize: 10, color: Colors.accent },
  date: { fontFamily: 'Inter_400Regular', fontSize: 10, color: Colors.textMuted },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  msgCount: { fontFamily: 'Inter_400Regular', fontSize: 10, color: Colors.textMuted },
});
