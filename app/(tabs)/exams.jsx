import { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  TouchableOpacity, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as WebBrowser from 'expo-web-browser';
import { useExams, useExamSubjects, useExamYears } from '../../hooks/useExams';
import { useIsAdmin } from '../../hooks/useAdmin';
import ScreenHeader from '../../components/ui/ScreenHeader';
import EmptyState from '../../components/ui/EmptyState';
import Badge from '../../components/ui/Badge';
import UploadExamModal from '../../components/admin/UploadExamModal';
import { formatDate } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

function ExamCard({ item, index }) {
  const semesterColor = item.semester === 'Rattrapage' ? Colors.warning : Colors.primary;

  const handleOpen = async () => {
    if (item.file_url) await WebBrowser.openBrowserAsync(item.file_url);
  };

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
      <TouchableOpacity style={styles.examCard} activeOpacity={0.8} onPress={handleOpen}>
        <View style={styles.examLeft}>
          <View style={[styles.yearBadge, { backgroundColor: Colors.primary + '20' }]}>
            <Text style={styles.yearText}>{item.year}</Text>
          </View>
        </View>
        <View style={styles.examContent}>
          <Text style={styles.examTitle} numberOfLines={2}>{item.title}</Text>
          <View style={styles.examMeta}>
            <Badge label={item.semester} color={semesterColor} />
            <Badge label={item.filiere} color={Colors.accent} />
          </View>
          <View style={styles.examFooter}>
            <Ionicons name="person-outline" size={12} color={Colors.textMuted} />
            <Text style={styles.examDate}>{formatDate(item.created_at)}</Text>
          </View>
        </View>
        <View style={styles.openBtn}>
          <Ionicons name="open-outline" size={20} color={Colors.primary} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

function FilterChips({ label, options, selected, onSelect, icon }) {
  return (
    <View style={styles.filterGroup}>
      <View style={styles.filterLabelRow}>
        <Ionicons name={icon} size={14} color={Colors.textMuted} />
        <Text style={styles.filterLabel}>{label}</Text>
      </View>
      <View style={styles.filterChips}>
        <TouchableOpacity
          style={[styles.chip, !selected && styles.chipActive]}
          onPress={() => onSelect(null)}
        >
          <Text style={[styles.chipText, !selected && styles.chipTextActive]}>Tous</Text>
        </TouchableOpacity>
        {options.map((opt) => {
          const isActive = selected === String(opt);
          return (
            <TouchableOpacity
              key={String(opt)}
              style={[styles.chip, isActive && styles.chipActive]}
              onPress={() => onSelect(isActive ? null : String(opt))}
            >
              <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{opt}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function ExamsScreen() {
  const [subject, setSubject] = useState(null);
  const [year, setYear] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [uploadModal, setUploadModal] = useState(false);
  const isAdmin = useIsAdmin();

  const { data: exams, isLoading, isError, refetch } = useExams({ subject, year: year ? parseInt(year) : undefined });
  const { data: subjects = [] } = useExamSubjects();
  const { data: years = [] } = useExamYears();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: Colors.surface }}>
        <ScreenHeader
          title="Anciens Examens"
          subtitle="Préparez-vous pour le succès"
          rightAction={isAdmin ? (
            <TouchableOpacity
              style={styles.adminBtn}
              onPress={() => setUploadModal(true)}
            >
              <Ionicons name="cloud-upload-outline" size={18} color={Colors.warning} />
            </TouchableOpacity>
          ) : null}
        />

        {/* Filtres */}
        <View style={styles.filtersContainer}>
          <FilterChips
            label="Matière"
            icon="book-outline"
            options={subjects}
            selected={subject}
            onSelect={setSubject}
          />
          <FilterChips
            label="Année"
            icon="calendar-outline"
            options={years}
            selected={year}
            onSelect={setYear}
          />
        </View>
      </SafeAreaView>

      {isLoading && !refreshing ? (
        <View style={styles.loader}>
          <ActivityIndicator color={Colors.primary} size="large" />
        </View>
      ) : isError ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="Erreur de chargement"
          actionLabel="Réessayer"
          onAction={refetch}
        />
      ) : (
        <FlatList
          data={exams ?? []}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => <ExamCard item={item} index={index} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
          ListEmptyComponent={
            <EmptyState
              icon="document-text-outline"
              title="Aucun examen trouvé"
              subtitle={isAdmin ? 'Appuyez sur ↑ pour uploader un examen.' : 'Les anciens examens seront ajoutés par les administrateurs.'}
              actionLabel={isAdmin ? 'Uploader un examen' : undefined}
              onAction={isAdmin ? () => setUploadModal(true) : undefined}
            />
          }
        />
      )}

      <UploadExamModal
        visible={uploadModal}
        onClose={() => setUploadModal(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  filtersContainer: {
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, gap: Spacing.sm,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  filterGroup: { gap: 6 },
  filterLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  filterLabel: { fontFamily: 'Inter_500Medium', fontSize: 11, color: Colors.textMuted },
  filterChips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    paddingHorizontal: Spacing.md, paddingVertical: 5,
    borderRadius: Spacing.radius.full, borderWidth: 1, borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  chipTextActive: { fontFamily: 'Inter_600SemiBold', color: Colors.white },
  list: { padding: Spacing.base, paddingBottom: Spacing.xxxl },

  examCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Spacing.radius.lg,
    padding: Spacing.md, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border, gap: Spacing.md,
    ...Spacing.shadow.sm,
  },
  examLeft: { alignItems: 'center' },
  yearBadge: {
    width: 52, height: 52, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  yearText: { fontFamily: 'Poppins_700Bold', fontSize: Typography.sizes.sm, color: Colors.primary },
  examContent: { flex: 1, gap: 6 },
  examTitle: { fontFamily: 'Inter_600SemiBold', fontSize: Typography.sizes.base, color: Colors.textPrimary, lineHeight: 20 },
  examMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  examFooter: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  examDate: { fontFamily: 'Inter_400Regular', fontSize: 10, color: Colors.textMuted },
  openBtn: { padding: Spacing.xs },
  adminBtn: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: Colors.warning + '20', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.warning + '40',
  },
});
