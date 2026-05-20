import { getDocuments, uploadDocument, supabase } from './supabase';

export async function fetchDocuments(filters) {
  return getDocuments(filters);
}

export async function publishDocument(userId, documentData) {
  return uploadDocument(userId, documentData);
}

export async function incrementDownloads(documentId) {
  await supabase.rpc('increment_downloads', { doc_id: documentId });
}

export async function deleteDocument(documentId, userId) {
  const { data: doc } = await supabase
    .from('documents')
    .select('file_url')
    .eq('id', documentId)
    .single();

  if (doc?.file_url) {
    const path = doc.file_url.split('/documents/')[1];
    if (path) await supabase.storage.from('documents').remove([path]);
  }

  const { error } = await supabase
    .from('documents')
    .delete()
    .eq('id', documentId)
    .eq('uploaded_by', userId);
  if (error) throw error;
}
