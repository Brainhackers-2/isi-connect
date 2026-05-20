import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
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
import { sendPasswordReset } from '../../services/authService';
import { forgotPasswordSchema } from '../../utils/validators';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [sent, setSent] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const resetMutation = useMutation({
    mutationFn: ({ email }) => sendPasswordReset(email),
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSent(true);
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });

  if (sent) {
    return (
      <View style={styles.root}>
        <LinearGradient colors={['#1A73E820', Colors.background]} style={StyleSheet.absoluteFill} />
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Animated.View entering={FadeIn.springify()} style={styles.sentContainer}>
          <View style={styles.sentIconCircle}>
            <LinearGradient colors={[Colors.success, '#0D9668']} style={styles.sentIconGradient}>
              <Ionicons name="mail-open-outline" size={48} color={Colors.white} />
            </LinearGradient>
          </View>
          <Text style={styles.sentTitle}>Email envoyé !</Text>
          <Text style={styles.sentSubtitle}>
            Vérifiez votre boîte mail et suivez les instructions pour réinitialiser votre mot de passe.
          </Text>
          <Button
            label="Retour à la connexion"
            onPress={() => router.replace('/(auth)/login')}
            style={{ marginTop: Spacing.xl }}
          />
        </Animated.View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient
        colors={['#1A73E820', Colors.background]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
      />

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
      </TouchableOpacity>

      <View style={styles.content}>
        <Animated.View entering={FadeIn.duration(500)} style={styles.iconWrap}>
          <View style={styles.iconCircle}>
            <Ionicons name="lock-open-outline" size={40} color={Colors.primary} />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(150).springify()} style={styles.form}>
          <Text style={styles.title}>Mot de passe oublié</Text>
          <Text style={styles.subtitle}>
            Entrez votre email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
          </Text>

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
                returnKeyType="done"
                onSubmitEditing={handleSubmit((d) => resetMutation.mutate(d))}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
              />
            )}
          />

          <Button
            label="Envoyer le lien"
            onPress={handleSubmit((d) => resetMutation.mutate(d))}
            loading={resetMutation.isPending}
            icon={<Ionicons name="send-outline" size={18} color={Colors.white} />}
            iconPosition="right"
          />

          <TouchableOpacity style={styles.backLink} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={14} color={Colors.primary} />
            <Text style={styles.backLinkText}>Retour à la connexion</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  backButton: {
    position: 'absolute',
    top: 56,
    left: Spacing.xl,
    zIndex: 10,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xxxl,
  },
  iconWrap: { alignItems: 'center', marginBottom: Spacing.xl },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: Colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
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
    lineHeight: 22,
    marginTop: -Spacing.sm,
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  backLinkText: {
    fontFamily: 'Inter_500Medium',
    fontSize: Typography.sizes.sm,
    color: Colors.primary,
  },

  // Sent state
  sentContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
    marginTop: 60,
  },
  sentIconCircle: { marginBottom: Spacing.md, ...Spacing.shadow.lg },
  sentIconGradient: {
    width: 100,
    height: 100,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sentTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Typography.sizes.xxl,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  sentSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: Typography.sizes.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
});
