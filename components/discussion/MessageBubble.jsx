import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Avatar from '../ui/Avatar';
import { formatDate } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

export default function MessageBubble({ message, isOwn, showAvatar = true }) {
  const profile = message.profiles;

  return (
    <Animated.View
      entering={FadeInDown.duration(300).springify()}
      style={[styles.row, isOwn && styles.rowOwn]}
    >
      {!isOwn && showAvatar && (
        <Avatar uri={profile?.avatar_url} name={profile?.full_name} size={32} style={styles.avatar} />
      )}
      {!isOwn && !showAvatar && <View style={{ width: 32 }} />}

      <View style={[styles.bubble, isOwn && styles.bubbleOwn]}>
        {!isOwn && showAvatar && (
          <Text style={styles.senderName}>{profile?.full_name ?? 'Utilisateur'}</Text>
        )}

        {isOwn ? (
          <LinearGradient
            colors={Colors.gradient.primary}
            style={styles.ownBubbleGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.ownText}>{message.content}</Text>
            <Text style={styles.ownTime}>{formatDate(message.created_at)}</Text>
          </LinearGradient>
        ) : (
          <View style={styles.otherBubble}>
            <Text style={styles.otherText}>{message.content}</Text>
            <Text style={styles.otherTime}>{formatDate(message.created_at)}</Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'flex-end',
    marginBottom: Spacing.sm, paddingHorizontal: Spacing.base,
  },
  rowOwn: { flexDirection: 'row-reverse' },
  avatar: { marginRight: Spacing.sm, marginBottom: 4 },
  bubble: { maxWidth: '75%' },
  bubbleOwn: { alignItems: 'flex-end' },
  senderName: {
    fontFamily: 'Inter_600SemiBold', fontSize: 11, color: Colors.primary,
    marginBottom: 3, marginLeft: 4,
  },

  ownBubbleGradient: {
    borderRadius: 18, borderBottomRightRadius: 4,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    gap: 2,
  },
  ownText: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.base, color: Colors.white, lineHeight: 20 },
  ownTime: { fontFamily: 'Inter_400Regular', fontSize: 10, color: Colors.white + 'AA', alignSelf: 'flex-end' },

  otherBubble: {
    backgroundColor: Colors.surface, borderRadius: 18, borderBottomLeftRadius: 4,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border, gap: 2,
  },
  otherText: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.base, color: Colors.textPrimary, lineHeight: 20 },
  otherTime: { fontFamily: 'Inter_400Regular', fontSize: 10, color: Colors.textMuted, alignSelf: 'flex-start' },
});
