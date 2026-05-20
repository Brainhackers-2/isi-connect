import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { getInitials } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

export default function WelcomeBanner({ profile }) {
  const initials = getInitials(profile?.full_name ?? '');
  const greeting = getGreeting();

  return (
    <Animated.View entering={FadeInDown.springify()} style={styles.container}>
      <LinearGradient
        colors={Colors.gradient.primary}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Cercles décoratifs */}
        <View style={styles.circle1} />
        <View style={styles.circle2} />

        <View style={styles.content}>
          <View style={styles.left}>
            <Text style={styles.greeting}>{greeting} 👋</Text>
            <Text style={styles.name} numberOfLines={1}>
              {profile?.full_name ?? 'Étudiant'}
            </Text>
            <View style={styles.pill}>
              <Ionicons name="school-outline" size={12} color={Colors.white + 'CC'} />
              <Text style={styles.pillText}>
                {profile?.filiere ?? 'ISI'} · {profile?.niveau ?? ''}
              </Text>
            </View>
          </View>

          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
        </View>

        {/* Stat rapide */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="book-outline" size={14} color={Colors.white + 'CC'} />
            <Text style={styles.statLabel}>Cours disponibles</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="people-outline" size={14} color={Colors.white + 'CC'} />
            <Text style={styles.statLabel}>Communauté active</Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.md },
  gradient: {
    borderRadius: Spacing.radius.xl,
    padding: Spacing.xl,
    overflow: 'hidden',
    ...Spacing.shadow.lg,
  },
  circle1: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    backgroundColor: Colors.white + '08', top: -60, right: -40,
  },
  circle2: {
    position: 'absolute', width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.white + '06', bottom: 20, left: -20,
  },

  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.base },
  left: { flex: 1, gap: 4 },
  greeting: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.sm, color: Colors.white + 'BB' },
  name: { fontFamily: 'Poppins_700Bold', fontSize: Typography.sizes.xl, color: Colors.white },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.white + '18', alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm, paddingVertical: 3,
    borderRadius: Spacing.radius.full,
  },
  pillText: { fontFamily: 'Inter_400Regular', fontSize: 11, color: Colors.white + 'CC' },

  avatar: {
    width: 52, height: 52, borderRadius: 18,
    backgroundColor: Colors.white + '25',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.white + '40',
  },
  avatarText: { fontFamily: 'Poppins_700Bold', fontSize: Typography.sizes.md, color: Colors.white },

  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: Spacing.md,
    borderTopWidth: 1, borderTopColor: Colors.white + '20',
  },
  statItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  statDivider: { width: 1, height: 20, backgroundColor: Colors.white + '30', marginHorizontal: Spacing.sm },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.xs, color: Colors.white + 'BB' },
});
