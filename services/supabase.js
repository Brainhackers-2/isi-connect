import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// AsyncStorage comme stockage de session (compatible Expo Go sans config native)
const AsyncStorageAdapter = {
  getItem: async (key) => {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: async (key, value) => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {}
  },
  removeItem: async (key) => {
    try {
      await AsyncStorage.removeItem(key);
    } catch {}
  },
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorageAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// ─── Helpers Auth ──────────────────────────────────────────────────────────────

export async function signUp({ email, password, fullName, filiere, niveau }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, filiere, niveau },
    },
  });
  if (error) throw error;
  return data;
}

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function resetPassword(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw error;
}

export async function getCurrentSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

// ─── Helpers Profil ────────────────────────────────────────────────────────────

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data;
}

export async function updateProfile(userId, updates) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function uploadAvatar(userId, uri) {
  const ext = uri.split('.').pop();
  const fileName = `${userId}/avatar.${ext}`;

  const response = await fetch(uri);
  const blob = await response.blob();

  const { error } = await supabase.storage
    .from('avatars')
    .upload(fileName, blob, { upsert: true, contentType: `image/${ext}` });
  if (error) throw error;

  const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
  return data.publicUrl;
}

// ─── Helpers Documents ─────────────────────────────────────────────────────────

export async function getDocuments({ categoryId, search, limit = 20, offset = 0 } = {}) {
  let query = supabase
    .from('documents')
    .select(`
      *,
      profiles:uploaded_by (full_name, avatar_url),
      categories (id, label, color)
    `)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (categoryId) query = query.eq('category_id', categoryId);
  if (search) query = query.ilike('title', `%${search}%`);

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function uploadDocument(userId, { title, description, categoryId, fileUri, fileName, fileSize }) {
  const filePath = `${userId}/${Date.now()}_${fileName}`;

  const response = await fetch(fileUri);
  const blob = await response.blob();

  const { error: uploadError } = await supabase.storage
    .from('documents')
    .upload(filePath, blob, { contentType: 'application/pdf' });
  if (uploadError) throw uploadError;

  const { data: urlData } = supabase.storage.from('documents').getPublicUrl(filePath);

  const { data, error } = await supabase
    .from('documents')
    .insert({
      title,
      description,
      category_id: categoryId,
      file_url: urlData.publicUrl,
      file_name: fileName,
      file_size: fileSize,
      uploaded_by: userId,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─── Helpers Examens ───────────────────────────────────────────────────────────

export async function getExams({ subject, year } = {}) {
  let query = supabase
    .from('exams')
    .select('*')
    .order('year', { ascending: false });

  if (subject) query = query.eq('subject', subject);
  if (year) query = query.eq('year', year);

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

// ─── Helpers Annonces ──────────────────────────────────────────────────────────

export async function getAnnouncements(limit = 10) {
  const { data, error } = await supabase
    .from('announcements')
    .select(`*, profiles:created_by (full_name, avatar_url)`)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data;
}

// ─── Helpers Discussions ───────────────────────────────────────────────────────

export async function getDiscussions(filiere) {
  let query = supabase
    .from('discussions')
    .select(`*, profiles:created_by (full_name, avatar_url, filiere), messages(count)`)
    .order('updated_at', { ascending: false });

  if (filiere) query = query.eq('filiere', filiere);

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getMessages(discussionId) {
  const { data, error } = await supabase
    .from('messages')
    .select(`*, profiles:user_id (id, full_name, avatar_url)`)
    .eq('discussion_id', discussionId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data;
}

export async function sendMessage(discussionId, userId, content) {
  const { data, error } = await supabase
    .from('messages')
    .insert({ discussion_id: discussionId, user_id: userId, content })
    .select(`*, profiles:user_id (id, full_name, avatar_url)`)
    .single();
  if (error) throw error;

  // Met à jour updated_at de la discussion
  await supabase
    .from('discussions')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', discussionId);

  return data;
}

export function subscribeToMessages(discussionId, callback) {
  return supabase
    .channel(`messages:${discussionId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `discussion_id=eq.${discussionId}` },
      callback
    )
    .subscribe();
}
