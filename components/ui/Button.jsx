import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

export default function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  style,
}) {
  const handlePress = async () => {
    if (loading || disabled) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };

  const isDisabled = disabled || loading;
  const sizeStyle = sizes[size];

  if (variant === 'primary' || variant === 'gradient') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.85}
        disabled={isDisabled}
        style={[styles.wrapper, sizeStyle.wrapper, isDisabled && styles.disabled, style]}
      >
        <LinearGradient
          colors={isDisabled ? [Colors.textMuted, Colors.textMuted] : Colors.gradient.primary}
          style={[styles.gradient, sizeStyle.inner]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} size="small" />
          ) : (
            <View style={styles.row}>
              {icon && iconPosition === 'left' && <View style={styles.iconLeft}>{icon}</View>}
              <Text style={[styles.label, sizeStyle.label]}>{label}</Text>
              {icon && iconPosition === 'right' && <View style={styles.iconRight}>{icon}</View>}
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const variantStyle = variants[variant] ?? variants.secondary;

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      disabled={isDisabled}
      style={[
        styles.wrapper,
        sizeStyle.wrapper,
        variantStyle.container,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variantStyle.labelColor} size="small" />
      ) : (
        <View style={styles.row}>
          {icon && iconPosition === 'left' && <View style={styles.iconLeft}>{icon}</View>}
          <Text style={[styles.label, sizeStyle.label, { color: variantStyle.labelColor }]}>
            {label}
          </Text>
          {icon && iconPosition === 'right' && <View style={styles.iconRight}>{icon}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
}

const variants = {
  secondary: {
    container: {
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
      borderRadius: Spacing.radius.lg,
    },
    labelColor: Colors.textPrimary,
  },
  ghost: {
    container: { backgroundColor: 'transparent' },
    labelColor: Colors.primary,
  },
  danger: {
    container: {
      backgroundColor: Colors.error + '20',
      borderWidth: 1,
      borderColor: Colors.error + '40',
      borderRadius: Spacing.radius.lg,
    },
    labelColor: Colors.error,
  },
};

const sizes = {
  sm: {
    wrapper: { height: 38 },
    inner: { paddingHorizontal: Spacing.md },
    label: { fontSize: Typography.sizes.sm },
  },
  md: {
    wrapper: { height: 52 },
    inner: { paddingHorizontal: Spacing.xl },
    label: { fontSize: Typography.sizes.base },
  },
  lg: {
    wrapper: { height: 58 },
    inner: { paddingHorizontal: Spacing.xxl },
    label: { fontSize: Typography.sizes.md },
  },
};

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: Spacing.radius.lg,
    overflow: 'hidden',
    width: '100%',
  },
  gradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: Typography.fonts.headingMedium,
    color: Colors.white,
  },
  iconLeft: { marginRight: Spacing.sm },
  iconRight: { marginLeft: Spacing.sm },
  disabled: { opacity: 0.5 },
});
