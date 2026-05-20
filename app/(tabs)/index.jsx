import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFeed } from '../../hooks/useFeed';
import { useAuthStore } from '../../store/authStore';
import { useIsAdmin } from '../../hooks/useAdmin';
import WelcomeBanner from '../../components/feed/WelcomeBanner';
import AnnouncementCard from '../../components/feed/AnnouncementCard';
import DocumentCard from '../../components/feed/DocumentCard';
import ScreenHeader from '../../components/ui/ScreenHeader';
import EmptyState from '../../components/ui/EmptyState';
import CreateAnnouncementModal from '../../components/admin/CreateAnnouncementModal';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

function SectionTitle({ label, count }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{label}</Text>
      {count !== undefined && (
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{count}</Text>
        </View>
      )}
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useFeed();
  const profile = useAuthStore((s) => s.profile);
  const isAdmin = useIsAdmin();
  const [announcementModal, setAnnouncementModal] = useState(false);

  const adminAction = isAdmin ? (
    <TouchableOpacity style={styles.adminBtn} onPress={() => setAnnouncementModal(true)}>
      <Ionicons name="megaphone-outline" size={18} color={Colors.warning} />
    </TouchableOpacity>
  ) : null;

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.safeHeader}>
        <ScreenHeader
          title="ISI Connect"
          subtitle="Bienvenue sur votre plateforme"
          rightAction={adminAction}
        />
      </SafeAreaView>

      {isLoading ? (
        <View style={styles.loader}>
          <ActivityIndicator color={Colors.primary} size="large" />
        </View>
      ) : isError ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="Impossible de charger le feed"
          subtitle="Vérifiez votre connexion internet."
          actionLabel="Réessayer"
          onAction={refetch}
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <WelcomeBanner profile={profile} />

          {/* Bouton Assistant IA */}
          <TouchableOpacity
            style={styles.aiCard}
            onPress={() => router.push('/assistant')}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[Colors.accent + 'DD', Colors.primary + 'DD']}
              style={styles.aiCardGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.aiCardIcon}>
                <Ionicons name="sparkles" size={24} color={Colors.white} />
              </View>
              <View style={styles.aiCardText}>
                <Text style={styles.aiCardTitle}>ISI Assistant IA</Text>
                <Text style={styles.aiCardSubtitle}>Propulsé par Groq · Llama 3.3 ✨</Text>
              </View>
              <Ionicons name="arrow-forward-circle" size={28} color={Colors.white + 'CC'} />
            </LinearGradient>
          </TouchableOpacity>

          {/* Annonces */}
          {data?.announcements?.length > 0 && (
            <Animated.View entering={FadeInDown.delay(100).springify()}>
              <SectionTitle label="Annonces" count={data.announcements.length} />
              {data.announcements.map((item, i) => (
                <AnnouncementCard key={item.id} item={item} index={i} />
              ))}
            </Animated.View>
          )}

          {/* Nouveaux documents */}
          {data?.documents?.length > 0 && (
            <Animated.View entering={FadeInDown.delay(200).springify()}>
              <SectionTitle label="Nouveaux cours" count={data.documents.length} />
              {data.documents.map((item, i) => (
                <DocumentCard key={item.id} item={item} index={i} />
              ))}
            </Animated.View>
          )}

          {!data?.announcements?.length && !data?.documents?.length && (
            <EmptyState
              icon="newspaper-outline"
              title="Aucune activité récente"
              subtitle="Soyez le premier à partager un cours !"
            />
          )}
        </ScrollView>
      )}
      <CreateAnnouncementModal
        visible={announcementModal}
        onClose={() => setAnnouncementModal(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  safeHeader: { backgroundColor: Colors.surface },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: Spacing.base, gap: Spacing.sm, paddingBottom: Spacing.xxxl },
  aiCard: { borderRadius: Spacing.radius.xl, overflow: 'hidden', marginBottom: Spacing.sm, ...Spacing.shadow.lg },
  aiCardGradient: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    paddingVertical: Spacing.md, paddingHorizontal: Spacing.base,
  },
  aiCardIcon: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: Colors.white + '20', alignItems: 'center', justifyContent: 'center',
  },
  aiCardText: { flex: 1 },
  aiCardTitle: { fontFamily: 'Poppins_600SemiBold', fontSize: Typography.sizes.base, color: Colors.white },
  aiCardSubtitle: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.sm, color: Colors.white + 'CC' },
  sectionRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    marginTop: Spacing.md, marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: Typography.sizes.md,
    color: Colors.textPrimary,
  },
  countBadge: {
    backgroundColor: Colors.primary + '25',
    paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: Spacing.radius.full,
  },
  countText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: Typography.sizes.xs,
    color: Colors.primary,
  },
  adminBtn: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: Colors.warning + '20', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.warning + '40',
  },
});
