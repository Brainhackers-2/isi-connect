import { getProfile, updateProfile, uploadAvatar, supabase } from './supabase';

export async function fetchProfile(userId) {
  return getProfile(userId);
}

export async function saveProfile(userId, updates) {
  return updateProfile(userId, updates);
}

export async function changeAvatar(userId, imageUri) {
  const publicUrl = await uploadAvatar(userId, imageUri);
  await updateProfile(userId, { avatar_url: publicUrl });
  return publicUrl;
}

export async function getUserDocuments(userId) {
  const { data, error } = await supabase
    .from('documents')
    .select(`
      *,
      profiles:uploaded_by (full_name, avatar_url),
      categories (id, label, color)
    `)
    .eq('uploaded_by', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}
