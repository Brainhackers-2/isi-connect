import { useState, useCallback } from 'react';
import {
  View, FlatList, StyleSheet, TextInput,
  TouchableOpacity, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDocuments } from '../../hooks/useDocuments';
import CategoryFilter from '../../components/documents/CategoryFilter';
import UploadModal from '../../components/documents/UploadModal';
import DocumentCard from '../../components/feed/DocumentCard';
import ScreenHeader from '../../components/ui/ScreenHeader';
import EmptyState from '../../components/ui/EmptyState';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

export default function DocumentsScreen() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(null);
  const [uploadVisible, setUploadVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, isError, refetch } = useDocuments({
    categoryId: category,
    search: search.length >= 2 ? search : undefined,
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const uploadAction = (
    <TouchableOpacity style={styles.uploadBtn} onPress={() => setUploadVisible(true)}>
      <Ionicons name="add" size={20} color={Colors.white} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: Colors.surface }}>
        <ScreenHeader
          title="Cours & Documents"
          subtitle="Partagés par la communauté"
          rightAction={uploadAction}
        />

        {/* Barre de recherche */}
        <View style={styles.searchRow}>
          <View style={styles.searchInput}>
            <Ionicons name="search-outline" size={18} color={Colors.textMuted} />
            <TextInput
              style={styles.searchText}
              placeholder="Rechercher un cours..."
              placeholderTextColor={Colors.textMuted}
              value={search}
              onChangeText={setSearch}
              returnKeyType="search"
              selectionColor={Colors.primary}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={16} color={Colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Filtres catégories */}
        <CategoryFilter selected={category} onSelect={setCategory} />
      </SafeAreaView>

      {isLoading && !refreshing ? (
        <View style={styles.loader}>
          <ActivityIndicator color={Colors.primary} size="large" />
        </View>
      ) : isError ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="Erreur de chargement"
          subtitle="Vérifiez votre connexion."
          actionLabel="Réessayer"
          onAction={refetch}
        />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => <DocumentCard item={item} index={index} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
          ListEmptyComponent={
            <EmptyState
              icon="library-outline"
              title="Aucun document trouvé"
              subtitle={search ? `Aucun résultat pour "${search}"` : 'Soyez le premier à partager un cours !'}
              actionLabel="Partager un cours"
              onAction={() => setUploadVisible(true)}
            />
          }
        />
      )}

      <UploadModal visible={uploadVisible} onClose={() => setUploadVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  uploadBtn: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  searchRow: { paddingHorizontal: Spacing.base, paddingTop: Spacing.sm, paddingBottom: 0 },
  searchInput: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Spacing.radius.md, paddingHorizontal: Spacing.md, height: 44,
  },
  searchText: {
    flex: 1, fontFamily: Typography.fonts.body,
    fontSize: Typography.sizes.base, color: Colors.textPrimary,
  },
  list: { padding: Spacing.base, paddingBottom: Spacing.xxxl },
});
