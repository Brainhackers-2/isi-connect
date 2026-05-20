import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createAnnouncement, uploadExam, deleteAnnouncement } from '../services/adminService';
import { useAuthStore } from '../store/authStore';

export function useIsAdmin() {
  const profile = useAuthStore((s) => s.profile);
  return profile?.is_admin === true;
}

export function useCreateAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, data }) => createAnnouncement(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });
}

export function useUploadExam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, data }) => uploadExam(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      queryClient.invalidateQueries({ queryKey: ['exam-subjects'] });
      queryClient.invalidateQueries({ queryKey: ['exam-years'] });
    },
  });
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteAnnouncement(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });
}
