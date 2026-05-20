import { useState } from 'react';
import {
  View, Text, StyleSheet, Modal, TouchableOpacity,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as DocumentPicker from 'expo-document-picker';
import * as Haptics from 'expo-haptics';
import { useUploadDocument } from '../../hooks/useDocuments';
import { uploadDocumentSchema } from '../../utils/validators';
import { useAuthStore } from '../../store/authStore';
import { CATEGORIES } from '../../constants/categories';
import { formatFileSize } from '../../utils/formatters';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

export default function UploadModal({ visible, onClose }) {
  const user = useAuthStore((s) => s.user);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const uploadMutation = useUploadDocument();

  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(uploadDocumentSchema),
    defaultValues: { title: '', description: '', categoryId: '' },
  });

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
    });
    if (!result.canceled && result.assets[0]) {
      setSelectedFile(result.assets[0]);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const onSubmit = async (data) => {
    if (!selectedFile) {
      Alert.alert('Fichier requis', 'Veuillez sélectionner un fichier PDF.');
      return;
    }
    if (!selectedCategory) {
      Alert.alert('Catégorie requise', 'Veuillez sélectionner une catégorie.');
      return;
    }

    uploadMutation.mutate(
      {
        userId: user.id,
        documentData: {
          title: data.title,
          description: data.description,
          categoryId: selectedCategory,
          fileUri: selectedFile.uri,
          fileName: selectedFile.name,
          fileSize: selectedFile.size,
        },
      },
      {
        onSuccess: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          reset();
          setSelectedFile(null);
          setSelectedCategory('');
          onClose();
        },
        onError: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Alert.alert('Erreur', "Échec de l'upload. Réessayez.");
        },
      }
    );
  };

  const handleClose = () => {
    reset();
    setSelectedFile(null);
    setSelectedCategory('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Partager un document</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
              <Ionicons name="close" size={20} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {/* Sélecteur de fichier */}
            <TouchableOpacity
              style={[styles.filePicker, selectedFile && styles.filePickerSelected]}
              onPress={pickFile}
            >
              {selectedFile ? (
                <View style={styles.fileInfo}>
                  <View style={styles.fileIconWrap}>
                    <Ionicons name="document-text" size={28} color={Colors.primary} />
                  </View>
                  <View style={styles.fileMeta}>
                    <Text style={styles.fileName} numberOfLines={2}>{selectedFile.name}</Text>
                    <Text style={styles.fileSize}>{formatFileSize(selectedFile.size)}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedFile(null)}>
                    <Ionicons name="close-circle" size={20} color={Colors.textMuted} />
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.fileEmpty}>
                  <View style={styles.fileEmptyIcon}>
                    <Ionicons name="cloud-upload-outline" size={32} color={Colors.primary} />
                  </View>
                  <Text style={styles.fileEmptyTitle}>Sélectionner un PDF</Text>
                  <Text style={styles.fileEmptyHint}>Taille max : 20 MB</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Titre */}
            <Controller
              control={control}
              name="title"
              render={({ field: { onChange, value, onBlur } }) => (
                <Input
                  label="Titre du document"
                  placeholder="Ex: Cours Réseaux Chapitre 3"
                  leftIcon="text-outline"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.title?.message}
                />
              )}
            />

            {/* Description */}
            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, value, onBlur } }) => (
                <Input
                  label="Description (optionnelle)"
                  placeholder="Résumé du contenu..."
                  leftIcon="information-circle-outline"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.description?.message}
                />
              )}
            />

            {/* Catégorie */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Catégorie</Text>
              <View style={styles.categoryGrid}>
                {CATEGORIES.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[styles.catChip, isActive && { backgroundColor: cat.color, borderColor: cat.color }]}
                      onPress={() => setSelectedCategory(cat.id)}
                    >
                      <Ionicons name={cat.icon} size={14} color={isActive ? Colors.white : cat.color} />
                      <Text style={[styles.catLabel, isActive && { color: Colors.white }]}>{cat.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <Button
              label={uploadMutation.isPending ? 'Upload en cours...' : 'Publier le document'}
              onPress={handleSubmit(onSubmit)}
              loading={uploadMutation.isPending}
              icon={<Ionicons name="cloud-upload-outline" size={18} color={Colors.white} />}
              iconPosition="right"
              style={{ marginTop: Spacing.sm }}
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
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingBottom: 32, maxHeight: '92%',
    borderTopWidth: 1, borderColor: Colors.border,
  },
  handle: {
    width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border,
    alignSelf: 'center', marginTop: Spacing.md, marginBottom: Spacing.sm,
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingBottom: Spacing.base,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  title: { fontFamily: 'Poppins_700Bold', fontSize: Typography.sizes.md, color: Colors.textPrimary },
  closeBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center',
  },
  body: { padding: Spacing.xl, gap: Spacing.md },

  filePicker: {
    borderWidth: 2, borderColor: Colors.border, borderStyle: 'dashed',
    borderRadius: Spacing.radius.lg, padding: Spacing.xl,
    backgroundColor: Colors.background,
  },
  filePickerSelected: {
    borderStyle: 'solid', borderColor: Colors.primary + '50',
    backgroundColor: Colors.primary + '08',
  },
  fileEmpty: { alignItems: 'center', gap: Spacing.sm },
  fileEmptyIcon: {
    width: 64, height: 64, borderRadius: 20,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center', justifyContent: 'center',
  },
  fileEmptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: Typography.sizes.base, color: Colors.textPrimary },
  fileEmptyHint: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.sm, color: Colors.textMuted },

  fileInfo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  fileIconWrap: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: Colors.primary + '20', alignItems: 'center', justifyContent: 'center',
  },
  fileMeta: { flex: 1 },
  fileName: { fontFamily: 'Inter_600SemiBold', fontSize: Typography.sizes.sm, color: Colors.textPrimary },
  fileSize: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.xs, color: Colors.textMuted, marginTop: 2 },

  section: { gap: Spacing.sm },
  sectionLabel: { fontFamily: 'Inter_500Medium', fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: Spacing.md, paddingVertical: 7,
    borderRadius: Spacing.radius.full, borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  catLabel: { fontFamily: 'Inter_500Medium', fontSize: Typography.sizes.sm, color: Colors.textSecondary },
});
