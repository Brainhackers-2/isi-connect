import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchProfile, saveProfile, changeAvatar, getUserDocuments } from '../services/profileService';
import { useAuthStore } from '../store/authStore';

export function useProfile(userId) {
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: () => fetchProfile(userId),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const setProfile = useAuthStore((s) => s.setProfile);

  return useMutation({
    mutationFn: ({ userId, updates }) => saveProfile(userId, updates),
    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(['profile', updatedProfile.id], updatedProfile);
      setProfile(updatedProfile);
    },
  });
}

export function useUpdateAvatar() {
  const queryClient = useQueryClient();
  const setProfile = useAuthStore((s) => s.setProfile);

  return useMutation({
    mutationFn: ({ userId, imageUri }) => changeAvatar(userId, imageUri),
    onSuccess: (avatarUrl, { userId }) => {
      queryClient.setQueryData(['profile', userId], (old) =>
        old ? { ...old, avatar_url: avatarUrl } : old
      );
      setProfile((prev) => ({ ...prev, avatar_url: avatarUrl }));
    },
  });
}

export function useUserDocuments(userId) {
  return useQuery({
    queryKey: ['profile-documents', userId],
    queryFn: () => getUserDocuments(userId),
    enabled: !!userId,
    staleTime: 1000 * 60 * 2,
  });
}
