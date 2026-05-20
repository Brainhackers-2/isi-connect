import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { onAuthStateChange } from '../services/authService';
import { getProfile } from '../services/supabase';

export function useAuth() {
  const { user, profile, session, isLoading, setAuth, clearAuth, setLoading } = useAuthStore();

  useEffect(() => {
    const { data: { subscription } } = onAuthStateChange(async (event, session) => {
      if (session?.user) {
        try {
          const profile = await getProfile(session.user.id);
          setAuth(session.user, session, profile);
        } catch {
          setAuth(session.user, session, null);
        }
      } else {
        clearAuth();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return { user, profile, session, isLoading, isAuthenticated: !!session };
}
