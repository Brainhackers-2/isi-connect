import { create } from 'zustand';

export const useUIStore = create((set) => ({
  toast: null,
  uploadModalVisible: false,
  onboardingDone: false,

  setOnboardingDone: (value) => set({ onboardingDone: value }),

  showToast: (message, type = 'info') => {
    set({ toast: { message, type, id: Date.now() } });
    setTimeout(() => set({ toast: null }), 3500);
  },

  hideToast: () => set({ toast: null }),

  showUploadModal: () => set({ uploadModalVisible: true }),
  hideUploadModal: () => set({ uploadModalVisible: false }),
}));
