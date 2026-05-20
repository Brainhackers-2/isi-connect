import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, ActivityIndicator, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { useUpdateProfile, useUpdateAvatar, useUserDocuments } from '../../hooks/useProfile';
import { logout } from '../../services/authService';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import DocumentCard from '../../components/feed/DocumentCard';
import ScreenHeader from '../../components/ui/ScreenHeader';
import EmptyState from '../../components/ui/EmptyState';
import { FILIERES, NIVEAUX } from '../../constants/categories';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

function StatCard({ label, value, icon, color }) {
  return (
    <View style={[styles.statCard, { borderTopColor: color }]}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');

  const updateMutation = useUpdateProfile();
  const avatarMutation = useUpdateAvatar();
  const { data: myDocs, isLoading: docsLoading } = useUserDocuments(user?.id);

  const pickAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission requise', "Autorisez l'accès à vos photos.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (asset.mimeType && !validTypes.includes(asset.mimeType)) {
        Alert.alert('Format non supporté', 'Utilisez une image JPG, PNG ou WebP.');
        return;
      }
      avatarMutation.mutate({ userId: user.id, imageUri: asset.uri });
    }
  };

  const saveProfile = () => {
    updateMutation.mutate(
      { userId: user.id, updates: { full_name: fullName, bio } },
      {
        onSuccess: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setEditing(false);
        },
      }
    );
  };

  const handleLogout = () => {
    Alert.alert('Déconnexion', 'Êtes-vous sûr de vouloir vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Déconnecter',
        style: 'destructive',
        onPress: async () => {
          await logout();
          queryClient.clear(); // Vide tout le cache React Query
          clearAuth();
        },
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: Colors.surface }}>
        <ScreenHeader
          title="Mon Profil"
          rightAction={
            <TouchableOpacity onPress={() => setEditing(!editing)} style={styles.editBtn}>
              <Ionicons name={editing ? 'close' : 'create-outline'} size={18} color={Colors.primary} />
            </TouchableOpacity>
          }
        />
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Carte profil */}
        <Animated.View entering={FadeInDown.springify()} style={styles.profileCard}>
          {/* Avatar */}
          <TouchableOpacity style={styles.avatarWrap} onPress={pickAvatar} disabled={avatarMutation.isPending}>
            <Avatar uri={profile?.avatar_url} name={profile?.full_name} size={88} />
            <View style={styles.avatarEditBadge}>
              {avatarMutation.isPending
                ? <ActivityIndicator size="small" color={Colors.white} />
                : <Ionicons name="camera" size={14} color={Colors.white} />}
            </View>
          </TouchableOpacity>

          {/* Nom */}
          {editing ? (
            <TextInput
              style={styles.nameInput}
              value={fullName}
              onChangeText={setFullName}
              placeholder="Votre nom"
              placeholderTextColor={Colors.textMuted}
              selectionColor={Colors.primary}
            />
          ) : (
            <Text style={styles.name}>{profile?.full_name ?? 'Chargement...'}</Text>
          )}

          <Text style={styles.email}>{user?.email}</Text>

          {/* Badges filière + niveau */}
          <View style={styles.badgesRow}>
            <Badge label={profile?.filiere ?? ''} color={Colors.primary} />
            <Badge label={profile?.niveau ?? ''} color={Colors.accent} />
            {profile?.is_admin && <Badge label="Admin" color={Colors.warning} />}
          </View>

          {/* Bio */}
          {editing ? (
            <TextInput
              style={styles.bioInput}
              value={bio}
              onChangeText={setBio}
              placeholder="Parlez de vous..."
              placeholderTextColor={Colors.textMuted}
              multiline
              maxLength={300}
              selectionColor={Colors.primary}
            />
          ) : profile?.bio ? (
            <Text style={styles.bio}>{profile.bio}</Text>
          ) : null}

          {editing && (
            <Button
              label="Enregistrer les modifications"
              onPress={saveProfile}
              loading={updateMutation.isPending}
              style={{ marginTop: Spacing.sm }}
            />
          )}
        </Animated.View>

        {/* Stats */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.statsRow}>
          <StatCard label="Documents" value={myDocs?.length ?? 0} icon="library-outline" color={Colors.primary} />
          <StatCard label="Filière" value={profile?.niveau ?? '–'} icon="school-outline" color={Colors.accent} />
          <StatCard label="Membre" value="Actif" icon="checkmark-circle-outline" color={Colors.success} />
        </Animated.View>

        {/* Mes documents */}
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <Text style={styles.sectionTitle}>Mes documents partagés</Text>
          {docsLoading ? (
            <ActivityIndicator color={Colors.primary} style={{ marginTop: Spacing.xl }} />
          ) : !myDocs?.length ? (
            <EmptyState
              icon="cloud-upload-outline"
              title="Aucun document partagé"
              subtitle="Partagez votre premier cours avec la communauté !"
            />
          ) : (
            myDocs.map((doc, i) => <DocumentCard key={doc.id} item={doc} index={i} />)
          )}
        </Animated.View>

        {/* Déconnexion */}
        <Animated.View entering={FadeInDown.delay(300).springify()} style={{ marginTop: Spacing.xl }}>
          <Button
            label="Se déconnecter"
            onPress={handleLogout}
            variant="danger"
            icon={<Ionicons name="log-out-outline" size={18} color={Colors.error} />}
            iconPosition="left"
          />
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.base, paddingBottom: Spacing.xxxl, gap: Spacing.base },

  profileCard: {
    backgroundColor: Colors.surface, borderRadius: Spacing.radius.xl,
    padding: Spacing.xl, alignItems: 'center', gap: Spacing.md,
    borderWidth: 1, borderColor: Colors.border, ...Spacing.shadow.md,
  },
  avatarWrap: { position: 'relative' },
  avatarEditBadge: {
    position: 'absolute', bottom: 0, right: 0,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.surface,
  },
  name: { fontFamily: 'Poppins_700Bold', fontSize: Typography.sizes.xl, color: Colors.textPrimary },
  email: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  badgesRow: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap', justifyContent: 'center' },
  bio: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.base, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  nameInput: {
    fontFamily: 'Poppins_600SemiBold', fontSize: Typography.sizes.xl, color: Colors.textPrimary,
    borderBottomWidth: 2, borderBottomColor: Colors.primary, paddingBottom: 4, width: '100%', textAlign: 'center',
  },
  bioInput: {
    fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.base, color: Colors.textPrimary,
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: Spacing.radius.md,
    padding: Spacing.md, width: '100%', minHeight: 72, textAlignVertical: 'top',
  },
  editBtn: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: Colors.primary + '20', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.primary + '40',
  },

  statsRow: { flexDirection: 'row', gap: Spacing.sm },
  statCard: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: Spacing.radius.lg,
    padding: Spacing.md, alignItems: 'center', gap: 4,
    borderWidth: 1, borderColor: Colors.border, borderTopWidth: 3,
  },
  statValue: { fontFamily: 'Poppins_700Bold', fontSize: Typography.sizes.lg, color: Colors.textPrimary },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.xs, color: Colors.textMuted },

  sectionTitle: { fontFamily: 'Poppins_600SemiBold', fontSize: Typography.sizes.md, color: Colors.textPrimary, marginBottom: Spacing.sm },
});
