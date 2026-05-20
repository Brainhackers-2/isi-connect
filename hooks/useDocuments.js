import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchDocuments, publishDocument, deleteDocument } from '../services/documentService';

export function useDocuments(filters = {}) {
  return useQuery({
    // Clé stable : on décompose les filtres pour éviter des objets différents avec le même contenu
    queryKey: ['documents', filters?.categoryId ?? null, filters?.search ?? null],
    queryFn: () => fetchDocuments(filters),
    staleTime: 1000 * 60 * 3,
    retry: 2,
  });
}

export function useUploadDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, documentData }) => publishDocument(userId, documentData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ documentId, userId }) => deleteDocument(documentId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['profile-documents'] });
    },
  });
}
