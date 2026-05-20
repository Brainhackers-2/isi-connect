import {
  getDiscussions,
  getMessages,
  sendMessage,
  subscribeToMessages,
  supabase,
} from './supabase';

export async function fetchDiscussions(filiere) {
  return getDiscussions(filiere);
}

export async function fetchMessages(discussionId) {
  return getMessages(discussionId);
}

export async function postMessage(discussionId, userId, content) {
  return sendMessage(discussionId, userId, content);
}

export function listenToMessages(discussionId, callback) {
  return subscribeToMessages(discussionId, (payload) => {
    if (payload.new) callback(payload.new);
  });
}

export async function createDiscussion(userId, title, filiere) {
  const { data, error } = await supabase
    .from('discussions')
    .insert({ title, filiere, created_by: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}
