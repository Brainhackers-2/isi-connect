import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Modal,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useMutation } from '@tanstack/react-query';
import { register } from '../../services/authService';
import { registerSchema } from '../../utils/validators';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { FILIERES, NIVEAUX } from '../../constants/categories';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

function SelectModal({ visible, title, options, selected, onSelect, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>{title}</Text>
          <FlatList
            data={options}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.modalOption, selected === item && styles.modalOptionActive]}
                onPress={() => { onSelect(item); onClose(); }}
              >
                <Text style={[styles.modalOptionText, selected === item && styles.modalOptionTextActive]}>
                  {item}
                </Text>
                {selected === item && (
                  <Ionicons name="checkmark" size={18} color={Colors.primary} />
                )}
              </TouchableOpacity>
            )}
          />
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

export default function RegisterScreen() {
  const router = useRouter();
  const [filiereModal, setFiliereModal] = useState(false);
  const [niveauModal, setNiveauModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [authError, setAuthError] = useState('');

  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      filiere: '',
      niveau: '',
    },
  });

  const registerMutation = useMutation({
    mutationFn: register,
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSuccessMsg('Compte créé ! Vérifiez votre email pour confirmer votre inscription.');
    },
    onError: (err) => {
      const msg = err.message?.includes('already registered')
        ? 'Cet email est déjà utilisé.'
        : 'Erreur lors de la création du compte.';
      setAuthError(msg);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });

  const onSubmit = (data) => {
    setAuthError('');
    registerMutation.mutate(data);
  };

  if (successMsg) {
    return (
      <View style={styles.successContainer}>
        <LinearGradient colors={Colors.gradient.primary} style={styles.successIcon}>
          <Ionicons name="checkmark-done" size={48} color={Colors.white} />
        </LinearGradient>
        <Text style={styles.successTitle}>Inscription réussie !</Text>
        <Text style={styles.successText}>{successMsg}</Text>
        <Button label="Se connecter" onPress={() => router.replace('/(auth)/login')} style={{ marginTop: Spacing.xl }} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient
        colors={['#6C63FF20', '#1A73E810', Colors.background]}
        style={StyleSheet.absoluteFill}
        start={{ x: 1, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View entering={FadeIn.duration(500)} style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.logoSmall}>
            <LinearGradient colors={Colors.gradient.primary} style={styles.logoCircleSmall}>
              <Ionicons name="school" size={18} color={Colors.white} />
            </LinearGradient>
            <Text style={styles.appNameSmall}>ISI Connect</Text>
          </View>
          <View style={{ width: 40 }} />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(150).springify()} style={styles.form}>
          <Text style={styles.title}>Créer un compte</Text>
          <Text style={styles.subtitle}>Rejoignez la communauté ISI 🎓</Text>

          {authError ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color={Colors.error} />
              <Text style={styles.errorBannerText}>{authError}</Text>
            </View>
          ) : null}

          <View style={styles.fields}>
            <Controller
              control={control}
              name="fullName"
              render={({ field: { onChange, value, onBlur } }) => (
                <Input
                  label="Nom complet"
                  placeholder="Prénom Nom"
                  leftIcon="person-outline"
                  autoCapitalize="words"
                  returnKeyType="next"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.fullName?.message}
                />
              )}
            />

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
                  placeholder="Min. 8 caractères"
                  leftIcon="lock-closed-outline"
                  secureTextEntry
                  returnKeyType="next"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, value, onBlur } }) => (
                <Input
                  label="Confirmer le mot de passe"
                  placeholder="••••••••"
                  leftIcon="shield-checkmark-outline"
                  secureTextEntry
                  returnKeyType="next"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.confirmPassword?.message}
                />
              )}
            />

            {/* Sélecteur Filière */}
            <Controller
              control={control}
              name="filiere"
              render={({ field: { onChange, value } }) => (
                <View style={{ gap: Spacing.xs }}>
                  <Text style={styles.selectorLabel}>Filière</Text>
                  <TouchableOpacity
                    style={[styles.selector, errors.filiere && styles.selectorError]}
                    onPress={() => setFiliereModal(true)}
                  >
                    <Ionicons name="school-outline" size={18} color={value ? Colors.textPrimary : Colors.textMuted} />
                    <Text style={[styles.selectorText, !value && styles.selectorPlaceholder]}>
                      {value || 'Sélectionner votre filière'}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color={Colors.textMuted} />
                  </TouchableOpacity>
                  {errors.filiere && (
                    <View style={styles.errorRow}>
                      <Ionicons name="alert-circle" size={12} color={Colors.error} />
                      <Text style={styles.errorText}>{errors.filiere.message}</Text>
                    </View>
                  )}
                  <SelectModal
                    visible={filiereModal}
                    title="Choisir une filière"
                    options={FILIERES}
                    selected={value}
                    onSelect={(v) => { onChange(v); setFiliereModal(false); }}
                    onClose={() => setFiliereModal(false)}
                  />
                </View>
              )}
            />

            {/* Sélecteur Niveau */}
            <Controller
              control={control}
              name="niveau"
              render={({ field: { onChange, value } }) => (
                <View style={{ gap: Spacing.xs }}>
                  <Text style={styles.selectorLabel}>Niveau</Text>
                  <TouchableOpacity
                    style={[styles.selector, errors.niveau && styles.selectorError]}
                    onPress={() => setNiveauModal(true)}
                  >
                    <Ionicons name="layers-outline" size={18} color={value ? Colors.textPrimary : Colors.textMuted} />
                    <Text style={[styles.selectorText, !value && styles.selectorPlaceholder]}>
                      {value || 'Sélectionner votre niveau'}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color={Colors.textMuted} />
                  </TouchableOpacity>
                  {errors.niveau && (
                    <View style={styles.errorRow}>
                      <Ionicons name="alert-circle" size={12} color={Colors.error} />
                      <Text style={styles.errorText}>{errors.niveau.message}</Text>
                    </View>
                  )}
                  <SelectModal
                    visible={niveauModal}
                    title="Choisir votre niveau"
                    options={NIVEAUX}
                    selected={value}
                    onSelect={(v) => { onChange(v); setNiveauModal(false); }}
                    onClose={() => setNiveauModal(false)}
                  />
                </View>
              )}
            />
          </View>

          <Button
            label="Créer mon compte"
            onPress={handleSubmit(onSubmit)}
            loading={registerMutation.isPending}
            icon={<Ionicons name="rocket-outline" size={18} color={Colors.white} />}
            iconPosition="right"
          />

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Déjà inscrit ?</Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.loginLink}>Se connecter</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.xl },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
    paddingTop: Spacing.base,
  },
  backButton: {
    width: 40, height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  logoSmall: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  logoCircleSmall: {
    width: 32, height: 32, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  appNameSmall: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Typography.sizes.base,
    color: Colors.textPrimary,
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
    marginTop: -Spacing.sm,
  },
  fields: { gap: Spacing.md },

  errorBanner: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.error + '15', padding: Spacing.md,
    borderRadius: Spacing.radius.md, borderWidth: 1, borderColor: Colors.error + '30',
  },
  errorBannerText: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.sm, color: Colors.error, flex: 1 },

  selectorLabel: { fontFamily: 'Inter_500Medium', fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  selector: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surface, borderWidth: 1.5, borderColor: Colors.border,
    borderRadius: Spacing.radius.md, height: 52, paddingHorizontal: Spacing.md,
  },
  selectorError: { borderColor: Colors.error },
  selectorText: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.base, color: Colors.textPrimary },
  selectorPlaceholder: { color: Colors.textMuted },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  errorText: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.xs, color: Colors.error },

  loginRow: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.xs },
  loginText: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  loginLink: { fontFamily: 'Inter_600SemiBold', fontSize: Typography.sizes.sm, color: Colors.primary },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: '#00000080', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: Spacing.xl, maxHeight: '70%', borderTopWidth: 1, borderColor: Colors.border,
  },
  modalHandle: {
    width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border,
    alignSelf: 'center', marginBottom: Spacing.base,
  },
  modalTitle: { fontFamily: 'Poppins_600SemiBold', fontSize: Typography.sizes.md, color: Colors.textPrimary, marginBottom: Spacing.md },
  modalOption: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: Spacing.md, paddingHorizontal: Spacing.sm,
    borderRadius: Spacing.radius.md, marginBottom: 2,
  },
  modalOptionActive: { backgroundColor: Colors.primary + '15' },
  modalOptionText: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.base, color: Colors.textPrimary },
  modalOptionTextActive: { fontFamily: 'Inter_500Medium', color: Colors.primary },

  // Success
  successContainer: {
    flex: 1, backgroundColor: Colors.background,
    alignItems: 'center', justifyContent: 'center', padding: Spacing.xxxl,
  },
  successIcon: {
    width: 96, height: 96, borderRadius: 32,
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xl,
  },
  successTitle: { fontFamily: 'Poppins_700Bold', fontSize: Typography.sizes.xl, color: Colors.textPrimary, textAlign: 'center' },
  successText: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.base, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24 },
});
