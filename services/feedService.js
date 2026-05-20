import { getAnnouncements, getDocuments } from './supabase';

export async function fetchFeedData() {
  const [announcements, documents] = await Promise.all([
    getAnnouncements(5),
    getDocuments({ limit: 5 }),
  ]);

  // Fusionner et trier par date décroissante
  const feed = [
    ...announcements.map((a) => ({ ...a, _type: 'announcement' })),
    ...documents.map((d) => ({ ...d, _type: 'document' })),
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return { feed, announcements, documents };
}
