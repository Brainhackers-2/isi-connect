import { useState } from 'react';
import {
  View, Text, StyleSheet, Modal, TouchableOpacity,
  TextInput, ScrollView, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useCreateAnnouncement } from '../../hooks/useAdmin';
import { useAuthStore } from '../../store/authStore';
import Button from '../ui/Button';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

const TYPES = [
  { id: 'info',   label: 'Information', icon: 'information-circle', color: Colors.primary },
  { id: 'urgent', label: 'Urgent',      icon: 'alert-circle',       color: Colors.error   },
  { id: 'event',  label: 'Événement',   icon: 'calendar',           color: Colors.accent  },
];

export default function CreateAnnouncementModal({ visible, onClose }) {
  const user = useAuthStore((s) => s.user);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState('info');
  const mutation = useCreateAnnouncement();

  const handleCreate = () => {
    if (!title.trim()) { Alert.alert('Champ requis', 'Le titre est obligatoire.'); return; }
    if (!content.trim()) { Alert.alert('Champ requis', 'Le contenu est obligatoire.'); return; }

    mutation.mutate(
      { userId: user.id, data: { title: title.trim(), content: content.trim(), type } },
      {
        onSuccess: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setTitle(''); setContent(''); setType('info');
          onClose();
        },
        onError: (err) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Alert.alert('Erreur', err.message || 'Impossible de publier l\'annonce.');
        },
      }
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.adminBadge}>
                <Ionicons name="shield-checkmark" size={14} color={Colors.warning} />
                <Text style={styles.adminText}>Admin</Text>
              </View>
              <Text style={styles.title}>Nouvelle annonce</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={20} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {/* Type */}
            <View style={styles.section}>
              <Text style={styles.label}>Type d'annonce</Text>
              <View style={styles.typeRow}>
                {TYPES.map((t) => (
                  <TouchableOpacity
                    key={t.id}
                    style={[styles.typeChip, type === t.id && { backgroundColor: t.color, borderColor: t.color }]}
                    onPress={() => setType(t.id)}
                  >
                    <Ionicons name={t.icon} size={14} color={type === t.id ? Colors.white : t.color} />
                    <Text style={[styles.typeLabel, type === t.id && { color: Colors.white }]}>{t.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Titre */}
            <View style={styles.section}>
              <Text style={styles.label}>Titre</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Changement d'horaire..."
                placeholderTextColor={Colors.textMuted}
                value={title}
                onChangeText={setTitle}
                maxLength={100}
                selectionColor={Colors.primary}
              />
            </View>

            {/* Contenu */}
            <View style={styles.section}>
              <Text style={styles.label}>Contenu</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                placeholder="Détails de l'annonce..."
                placeholderTextColor={Colors.textMuted}
                value={content}
                onChangeText={setContent}
                multiline
                maxLength={1000}
                textAlignVertical="top"
                selectionColor={Colors.primary}
              />
              <Text style={styles.charCount}>{content.length}/1000</Text>
            </View>

            <Button
              label={mutation.isPending ? 'Publication...' : 'Publier l\'annonce'}
              onPress={handleCreate}
              loading={mutation.isPending}
              icon={<Ionicons name="megaphone-outline" size={18} color={Colors.white} />}
              iconPosition="right"
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: '#000000AA', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    maxHeight: '90%', borderTopWidth: 1, borderColor: Colors.border,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, alignSelf: 'center', marginTop: Spacing.md },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  headerLeft: { gap: 4 },
  adminBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.warning + '20', paddingHorizontal: Spacing.sm, paddingVertical: 2,
    borderRadius: Spacing.radius.full, alignSelf: 'flex-start',
  },
  adminText: { fontFamily: 'Inter_600SemiBold', fontSize: 10, color: Colors.warning },
  title: { fontFamily: 'Poppins_700Bold', fontSize: Typography.sizes.md, color: Colors.textPrimary },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  body: { padding: Spacing.xl, gap: Spacing.md, paddingBottom: 32 },
  section: { gap: Spacing.sm },
  label: { fontFamily: 'Inter_500Medium', fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  typeRow: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  typeChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: Spacing.md, paddingVertical: 7,
    borderRadius: Spacing.radius.full, borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  typeLabel: { fontFamily: 'Inter_500Medium', fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  input: {
    backgroundColor: Colors.background, borderWidth: 1.5, borderColor: Colors.border,
    borderRadius: Spacing.radius.md, padding: Spacing.md,
    fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.base, color: Colors.textPrimary,
  },
  inputMultiline: { minHeight: 100, textAlignVertical: 'top' },
  charCount: { fontFamily: 'Inter_400Regular', fontSize: 10, color: Colors.textMuted, alignSelf: 'flex-end' },
});
