import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useMutation } from '@tanstack/react-query';
import { login } from '../../services/authService';
import { loginSchema } from '../../utils/validators';
import { useAuthStore } from '../../store/authStore';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

const DEMO_EMAIL = 'demo@isi.sn';
const DEMO_PASSWORD = 'Demo2024!';

export default function LoginScreen() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [authError, setAuthError] = useState('');

  const { control, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: ({ user, session, profile }) => {
      setAuth(user, session, profile);
    },
    onError: (err) => {
      const msg = err.message?.includes('Invalid login')
        ? 'Email ou mot de passe incorrect.'
        : 'Erreur de connexion. Réessayez.';
      setAuthError(msg);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });

  const onSubmit = (data) => {
    setAuthError('');
    loginMutation.mutate(data);
  };

  const fillDemo = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setValue('email', DEMO_EMAIL);
    setValue('password', DEMO_PASSWORD);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Arrière-plan avec dégradé */}
      <LinearGradient
        colors={['#1A73E825', '#6C63FF10', Colors.background]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* En-tête */}
        <Animated.View entering={FadeIn.duration(700)} style={styles.header}>
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={Colors.gradient.primary}
              style={styles.logoCircle}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="school" size={32} color={Colors.white} />
            </LinearGradient>
          </View>
          <Text style={styles.appName}>ISI Connect</Text>
          <Text style={styles.tagline}>La plateforme des étudiants ISI</Text>
        </Animated.View>

        {/* Formulaire */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.form}>
          <Text style={styles.title}>Connexion</Text>
          <Text style={styles.subtitle}>Heureux de vous revoir 👋</Text>

          {/* Bouton démo jury */}
          <TouchableOpacity style={styles.demoButton} onPress={fillDemo}>
            <Ionicons name="flash" size={14} color={Colors.accent} />
            <Text style={styles.demoText}>Compte démo (jury)</Text>
          </TouchableOpacity>

          {authError ? (
            <Animated.View entering={FadeIn} style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color={Colors.error} />
              <Text style={styles.errorBannerText}>{authError}</Text>
            </Animated.View>
          ) : null}

          <View style={styles.fields}>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value, onBlur } }) => (
                <Input
                  label="Adresse email"
                  placeholder="vous@isi.sn"
                  leftIcon="mail-outline"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.email?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value, onBlur } }) => (
                <Input
                  label="Mot de passe"
                  placeholder="••••••••"
                  leftIcon="lock-closed-outline"
                  secureTextEntry
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit(onSubmit)}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                />
              )}
            />
          </View>

          <TouchableOpacity
            style={styles.forgotLink}
            onPress={() => router.push('/(auth)/forgot-password')}
          >
            <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
          </TouchableOpacity>

          <Button
            label="Se connecter"
            onPress={handleSubmit(onSubmit)}
            loading={loginMutation.isPending}
            icon={<Ionicons name="arrow-forward" size={18} color={Colors.white} />}
            iconPosition="right"
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>ou</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.registerRow}>
            <Text style={styles.registerText}>Pas encore de compte ?</Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
              <Text style={styles.registerLink}>S'inscrire</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xxxl,
  },

  // Header
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxxl,
  },
  logoContainer: {
    marginBottom: Spacing.md,
    ...Spacing.shadow.lg,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Typography.sizes.xxl,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  tagline: {
    fontFamily: 'Inter_400Regular',
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },

  // Form
  form: {
    backgroundColor: Colors.surface,
    borderRadius: Spacing.radius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.base,
    ...Spacing.shadow.md,
  },
  title: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Typography.sizes.xl,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: Typography.sizes.base,
    color: Colors.textSecondary,
    marginTop: -Spacing.sm,
  },

  // Bouton démo
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    alignSelf: 'flex-start',
    backgroundColor: Colors.accent + '20',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Spacing.radius.full,
    borderWidth: 1,
    borderColor: Colors.accent + '40',
  },
  demoText: {
    fontFamily: 'Inter_500Medium',
    fontSize: Typography.sizes.xs,
    color: Colors.accent,
  },

  // Error
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.error + '15',
    padding: Spacing.md,
    borderRadius: Spacing.radius.md,
    borderWidth: 1,
    borderColor: Colors.error + '30',
  },
  errorBannerText: {
    fontFamily: 'Inter_400Regular',
    fontSize: Typography.sizes.sm,
    color: Colors.error,
    flex: 1,
  },

  fields: { gap: Spacing.md },

  forgotLink: { alignSelf: 'flex-end' },
  forgotText: {
    fontFamily: 'Inter_500Medium',
    fontSize: Typography.sizes.sm,
    color: Colors.primary,
  },

  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    fontFamily: 'Inter_400Regular',
    fontSize: Typography.sizes.sm,
    color: Colors.textMuted,
  },

  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  registerText: {
    fontFamily: 'Inter_400Regular',
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
  },
  registerLink: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: Typography.sizes.sm,
    color: Colors.primary,
  },
});
