import { useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchDiscussions,
  fetchMessages,
  postMessage,
  listenToMessages,
  createDiscussion,
} from '../services/discussionService';

// Ajoute un message sans doublon (même id = ignoré)
function addMessageUnique(old, newMessage) {
  if (!old) return [newMessage];
  if (old.some((m) => m.id === newMessage.id)) return old;
  return [...old, newMessage];
}

export function useDiscussions(filiere) {
  return useQuery({
    queryKey: ['discussions', filiere],
    queryFn: () => fetchDiscussions(filiere),
    staleTime: 1000 * 60,
    retry: 2,
  });
}

export function useMessages(discussionId) {
  const queryClient = useQueryClient();
  const channelRef = useRef(null);

  const query = useQuery({
    queryKey: ['messages', discussionId],
    queryFn: () => fetchMessages(discussionId),
    enabled: !!discussionId,
    staleTime: 0,
  });

  useEffect(() => {
    if (!discussionId) return;

    channelRef.current = listenToMessages(discussionId, (newMessage) => {
      queryClient.setQueryData(['messages', discussionId], (old) =>
        addMessageUnique(old, newMessage)
      );
    });

    return () => {
      channelRef.current?.unsubscribe();
    };
  }, [discussionId]);

  return query;
}

export function useSendMessage(discussionId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, content }) => postMessage(discussionId, userId, content),
    onSuccess: (newMessage) => {
      // Mise à jour du cache messages (déduplication Realtime)
      queryClient.setQueryData(['messages', discussionId], (old) =>
        addMessageUnique(old, newMessage)
      );
      // Invalide seulement les listes de discussions (pour updated_at), pas tout
      queryClient.invalidateQueries({ queryKey: ['discussions'], exact: false });
    },
  });
}

export function useCreateDiscussion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, title, filiere }) => createDiscussion(userId, title, filiere),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discussions'] });
    },
  });
}
