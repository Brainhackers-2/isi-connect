import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,
  profile: null,
  session: null,
  isLoading: true,

  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setSession: (session) => set({ session }),
  setLoading: (isLoading) => set({ isLoading }),

  setAuth: (user, session, profile) => set({ user, session, profile, isLoading: false }),

  clearAuth: () => set({ user: null, profile: null, session: null, isLoading: false }),
}));
