import { useEffect, useState, useRef } from 'react';
import { View, Platform } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { onAuthStateChange } from '../services/authService';
import { getProfile } from '../services/supabase';
import { isOnboardingDone } from '../utils/storage';
import Toast from '../components/ui/Toast';
import { Colors } from '../constants/colors';

// SplashScreen uniquement sur mobile — sur web il bloque l'affichage
if (Platform.OS !== 'web') {
  SplashScreen.preventAutoHideAsync();
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 1000 * 60 * 5 },
  },
});

function RootLayoutContent() {
  const router = useRouter();
  const segments = useSegments();
  const { user, session, isLoading, setAuth, clearAuth } = useAuthStore();
  const { onboardingDone, setOnboardingDone } = useUIStore();
  const [onboardingChecked, setOnboardingChecked] = useState(false);
  const splashHidden = useRef(false);

  // Initialise l'auth listener une seule fois
  useEffect(() => {
    const { data: { subscription } } = onAuthStateChange(async (event, newSession) => {
      if (newSession?.user) {
        try {
          const profile = await getProfile(newSession.user.id);
          setAuth(newSession.user, newSession, profile);
        } catch {
          setAuth(newSession.user, newSession, null);
        }
      } else {
        clearAuth();
      }
    });

    // Timeout plus court sur web (réseau local), plus long sur mobile (réseau mobile)
    const timeoutMs = Platform.OS === 'web' ? 3000 : 8000;
    const timeout = setTimeout(() => {
      const { isLoading } = useAuthStore.getState();
      if (isLoading) clearAuth();
    }, timeoutMs);

    return () => {
      subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  // Vérifie l'onboarding une seule fois depuis AsyncStorage
  useEffect(() => {
    isOnboardingDone().then((done) => {
      setOnboardingDone(done);
      setOnboardingChecked(true);
    });
  }, []);

  // Cache le splash screen dès que auth + onboarding sont prêts (mobile uniquement)
  useEffect(() => {
    if (Platform.OS === 'web') return;
    if (!isLoading && onboardingChecked && !splashHidden.current) {
      splashHidden.current = true;
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isLoading, onboardingChecked]);

  // Guard de navigation
  useEffect(() => {
    if (isLoading || !onboardingChecked) return;

    const inAuth     = segments[0] === '(auth)';
    const inOnboarding = segments[0] === 'onboarding';
    const isAuth     = !!session;

    if (!onboardingDone && !inOnboarding) {
      router.replace('/onboarding');
      return;
    }
    if (onboardingDone && !isAuth && !inAuth) {
      router.replace('/(auth)/login');
      return;
    }
    if (isAuth && (inAuth || inOnboarding)) {
      router.replace('/(tabs)');
      return;
    }
  }, [session, isLoading, segments, onboardingChecked, onboardingDone]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="onboarding"   options={{ animation: 'fade' }} />
      <Stack.Screen name="(auth)"       options={{ animation: 'fade' }} />
      <Stack.Screen name="(tabs)"       options={{ animation: 'fade' }} />
      <Stack.Screen name="chat"          options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="assistant"     options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="light" backgroundColor={Colors.background} />
        <View style={{ flex: 1 }}>
          <RootLayoutContent />
          <Toast />
        </View>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
