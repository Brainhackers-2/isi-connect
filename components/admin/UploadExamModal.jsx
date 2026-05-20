import { useState } from 'react';
import {
  View, Text, StyleSheet, Modal, TouchableOpacity,
  TextInput, ScrollView, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as Haptics from 'expo-haptics';
import { useUploadExam } from '../../hooks/useAdmin';
import { useAuthStore } from '../../store/authStore';
import Button from '../ui/Button';
import { FILIERES, NIVEAUX } from '../../constants/categories';
import { formatFileSize } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

const SEMESTRES = ['S1', 'S2', 'Rattrapage'];
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 6 }, (_, i) => String(CURRENT_YEAR - i));

export default function UploadExamModal({ visible, onClose }) {
  const user = useAuthStore((s) => s.user);
  const [title, setTitle]     = useState('');
  const [subject, setSubject] = useState('');
  const [year, setYear]       = useState(String(CURRENT_YEAR));
  const [semester, setSemester] = useState('S1');
  const [filiere, setFiliere]   = useState('Informatique');
  const [file, setFile]         = useState(null);
  const mutation = useUploadExam();

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
    });
    if (!result.canceled && result.assets[0]) {
      setFile(result.assets[0]);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleUpload = () => {
    if (!title.trim()) { Alert.alert('Champ requis', 'Le titre est obligatoire.'); return; }
    if (!subject.trim()) { Alert.alert('Champ requis', 'La matière est obligatoire.'); return; }
    if (!file) { Alert.alert('Fichier requis', 'Sélectionnez un fichier PDF.'); return; }

    mutation.mutate(
      {
        userId: user.id,
        data: {
          title: title.trim(),
          subject: subject.trim(),
          year,
          semester,
          filiere,
          fileUri: file.uri,
          fileName: file.name,
        },
      },
      {
        onSuccess: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setTitle(''); setSubject(''); setYear(String(CURRENT_YEAR));
          setSemester('S1'); setFiliere('Informatique'); setFile(null);
          onClose();
        },
        onError: (err) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Alert.alert('Erreur', err.message || 'Impossible d\'uploader l\'examen.');
        },
      }
    );
  };

  const ChipSelector = ({ label, options, selected, onSelect }) => (
    <View style={styles.section}>
      <Text style={styles.label}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {options.map((opt) => (
          <TouchableOpacity
            key={opt}
            style={[styles.chip, selected === opt && styles.chipActive]}
            onPress={() => onSelect(opt)}
          >
            <Text style={[styles.chipText, selected === opt && styles.chipTextActive]}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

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
              <Text style={styles.title}>Uploader un examen</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={20} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {/* PDF Picker */}
            <TouchableOpacity
              style={[styles.filePicker, file && styles.filePickerSelected]}
              onPress={pickFile}
            >
              {file ? (
                <View style={styles.fileInfo}>
                  <View style={styles.fileIcon}>
                    <Ionicons name="document-text" size={24} color={Colors.error} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fileName} numberOfLines={1}>{file.name}</Text>
                    <Text style={styles.fileSize}>{formatFileSize(file.size)}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setFile(null)}>
                    <Ionicons name="close-circle" size={20} color={Colors.textMuted} />
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.fileEmpty}>
                  <Ionicons name="cloud-upload-outline" size={32} color={Colors.error} />
                  <Text style={styles.fileEmptyText}>Sélectionner le PDF de l'examen</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Titre */}
            <View style={styles.section}>
              <Text style={styles.label}>Titre de l'examen</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Examen Réseaux S1 2024"
                placeholderTextColor={Colors.textMuted}
                value={title}
                onChangeText={setTitle}
                selectionColor={Colors.primary}
              />
            </View>

            {/* Matière */}
            <View style={styles.section}>
              <Text style={styles.label}>Matière</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Réseaux Informatiques"
                placeholderTextColor={Colors.textMuted}
                value={subject}
                onChangeText={setSubject}
                selectionColor={Colors.primary}
              />
            </View>

            <ChipSelector label="Année" options={YEARS} selected={year} onSelect={setYear} />
            <ChipSelector label="Semestre" options={SEMESTRES} selected={semester} onSelect={setSemester} />
            <ChipSelector label="Filière" options={FILIERES} selected={filiere} onSelect={setFiliere} />

            <Button
              label={mutation.isPending ? 'Upload en cours...' : 'Publier l\'examen'}
              onPress={handleUpload}
              loading={mutation.isPending}
              icon={<Ionicons name="cloud-upload-outline" size={18} color={Colors.white} />}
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
    maxHeight: '92%', borderTopWidth: 1, borderColor: Colors.border,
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
  input: {
    backgroundColor: Colors.background, borderWidth: 1.5, borderColor: Colors.border,
    borderRadius: Spacing.radius.md, padding: Spacing.md,
    fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.base, color: Colors.textPrimary,
  },
  chipRow: { gap: Spacing.sm, flexDirection: 'row' },
  chip: {
    paddingHorizontal: Spacing.md, paddingVertical: 7,
    borderRadius: Spacing.radius.full, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.background,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  chipTextActive: { fontFamily: 'Inter_600SemiBold', color: Colors.white },
  filePicker: {
    borderWidth: 2, borderColor: Colors.border, borderStyle: 'dashed',
    borderRadius: Spacing.radius.lg, padding: Spacing.xl, backgroundColor: Colors.background,
  },
  filePickerSelected: { borderStyle: 'solid', borderColor: Colors.error + '50', backgroundColor: Colors.error + '08' },
  fileEmpty: { alignItems: 'center', gap: Spacing.sm },
  fileEmptyText: { fontFamily: 'Inter_600SemiBold', fontSize: Typography.sizes.base, color: Colors.textPrimary },
  fileInfo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  fileIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: Colors.error + '20', alignItems: 'center', justifyContent: 'center' },
  fileName: { fontFamily: 'Inter_600SemiBold', fontSize: Typography.sizes.sm, color: Colors.textPrimary },
  fileSize: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.xs, color: Colors.textMuted },
});
