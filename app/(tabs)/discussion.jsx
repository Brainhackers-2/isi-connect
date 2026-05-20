import { useState, useCallback } from 'react';
import {
  View, FlatList, StyleSheet, TextInput,
  TouchableOpacity, Modal, Text, ActivityIndicator,
  RefreshControl, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useDiscussions, useCreateDiscussion } from '../../hooks/useDiscussion';
import { useAuthStore } from '../../store/authStore';
import ThreadCard from '../../components/discussion/ThreadCard';
import ScreenHeader from '../../components/ui/ScreenHeader';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import { FILIERES } from '../../constants/categories';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

function NewThreadModal({ visible, onClose, userId }) {
  const [title, setTitle] = useState('');
  const [filiere, setFiliere] = useState('');
  const createMutation = useCreateDiscussion();

  const handleCreate = () => {
    if (title.trim().length < 5) {
      Alert.alert('Titre trop court', 'Le titre doit contenir au moins 5 caractères.');
      return;
    }
    if (!filiere) {
      Alert.alert('Filière requise', 'Veuillez sélectionner une filière.');
      return;
    }
    createMutation.mutate(
      { userId, title: title.trim(), filiere },
      { onSuccess: () => { setTitle(''); setFiliere(''); onClose(); } }
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.handle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nouvelle discussion</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color={Colors.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={{ gap: Spacing.xs }}>
                <Text style={styles.inputLabel}>Titre de la discussion</Text>
                <View style={styles.textInputWrap}>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Posez votre question..."
                    placeholderTextColor={Colors.textMuted}
                    value={title}
                    onChangeText={setTitle}
                    multiline
                    maxLength={200}
                    selectionColor={Colors.primary}
                  />
                </View>
              </View>

              <View style={{ gap: Spacing.xs }}>
                <Text style={styles.inputLabel}>Filière</Text>
                <View style={styles.filiereGrid}>
                  {FILIERES.map((f) => (
                    <TouchableOpacity
                      key={f}
                      style={[styles.filiereChip, filiere === f && styles.filiereChipActive]}
                      onPress={() => setFiliere(f)}
                    >
                      <Text style={[styles.filiereChipText, filiere === f && styles.filiereChipTextActive]}>
                        {f}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <Button
                label="Créer la discussion"
                onPress={handleCreate}
                loading={createMutation.isPending}
                icon={<Ionicons name="chatbubbles-outline" size={18} color={Colors.white} />}
                iconPosition="right"
              />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default function DiscussionScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const [modalVisible, setModalVisible] = useState(false);
  const [filterFiliere, setFilterFiliere] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const { data: threads, isLoading, isError, refetch } = useDiscussions(filterFiliere);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const addBtn = (
    <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
      <Ionicons name="add" size={20} color={Colors.white} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: Colors.surface }}>
        <ScreenHeader title="Discussions" subtitle="Posez vos questions" rightAction={addBtn} />

        {/* Filtre filière */}
        <FlatList
          horizontal
          data={[{ id: null, label: 'Toutes' }, ...FILIERES.map((f) => ({ id: f, label: f }))]}
          keyExtractor={(item) => String(item.id)}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => {
            const isActive = filterFiliere === item.id;
            return (
              <TouchableOpacity
                style={[styles.filterChip, isActive && styles.filterChipActive]}
                onPress={() => setFilterFiliere(item.id)}
              >
                <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </SafeAreaView>

      {isLoading && !refreshing ? (
        <View style={styles.loader}>
          <ActivityIndicator color={Colors.primary} size="large" />
        </View>
      ) : isError ? (
        <EmptyState icon="cloud-offline-outline" title="Erreur de chargement" actionLabel="Réessayer" onAction={refetch} />
      ) : (
        <FlatList
          data={threads ?? []}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <ThreadCard
              item={item}
              index={index}
              onPress={() => router.push(`/chat/${item.id}`)}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
          ListEmptyComponent={
            <EmptyState
              icon="chatbubbles-outline"
              title="Aucune discussion"
              subtitle="Lancez la première discussion de votre filière !"
              actionLabel="Nouvelle discussion"
              onAction={() => setModalVisible(true)}
            />
          }
        />
      )}

      <NewThreadModal visible={modalVisible} onClose={() => setModalVisible(false)} userId={user?.id} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  addBtn: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  filterList: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, gap: Spacing.sm },
  filterChip: {
    paddingHorizontal: Spacing.md, paddingVertical: 6,
    borderRadius: Spacing.radius.full, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  filterTextActive: { fontFamily: 'Inter_600SemiBold', color: Colors.white },
  list: { padding: Spacing.base, paddingBottom: Spacing.xxxl },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: '#000000AA', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingBottom: 32, borderTopWidth: 1, borderColor: Colors.border,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, alignSelf: 'center', marginTop: Spacing.md },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  modalTitle: { fontFamily: 'Poppins_700Bold', fontSize: Typography.sizes.md, color: Colors.textPrimary },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  modalBody: { padding: Spacing.xl, gap: Spacing.md },
  inputLabel: { fontFamily: 'Inter_500Medium', fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  textInputWrap: {
    backgroundColor: Colors.background, borderWidth: 1.5, borderColor: Colors.border,
    borderRadius: Spacing.radius.md, padding: Spacing.md, minHeight: 80,
  },
  textInput: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.base, color: Colors.textPrimary },
  filiereGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  filiereChip: {
    paddingHorizontal: Spacing.md, paddingVertical: 6,
    borderRadius: Spacing.radius.full, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.background,
  },
  filiereChipActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  filiereChipText: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  filiereChipTextActive: { fontFamily: 'Inter_600SemiBold', color: Colors.white },
});
