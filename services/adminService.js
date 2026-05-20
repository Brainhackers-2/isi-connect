import { supabase } from './supabase';

export async function createAnnouncement(userId, { title, content, type }) {
  const { data, error } = await supabase
    .from('announcements')
    .insert({ title, content, type, created_by: userId })
    .select(`*, profiles:created_by (full_name, avatar_url)`)
    .single();
  if (error) throw error;
  return data;
}

export async function uploadExam(userId, { title, subject, year, semester, filiere, fileUri, fileName }) {
  const filePath = `${userId}/${Date.now()}_${fileName}`;

  const response = await fetch(fileUri);
  const blob = await response.blob();

  const { error: uploadError } = await supabase.storage
    .from('exams')
    .upload(filePath, blob, { contentType: 'application/pdf' });
  if (uploadError) throw uploadError;

  const { data: urlData } = supabase.storage.from('exams').getPublicUrl(filePath);

  const { data, error } = await supabase
    .from('exams')
    .insert({
      title,
      subject,
      year: parseInt(year),
      semester,
      filiere,
      file_url: urlData.publicUrl,
      file_name: fileName,
      uploaded_by: userId,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteAnnouncement(announcementId) {
  const { error } = await supabase
    .from('announcements')
    .delete()
    .eq('id', announcementId);
  if (error) throw error;
}
