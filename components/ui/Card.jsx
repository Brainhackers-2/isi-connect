import { View, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing } from '../../constants/spacing';

export default function Card({ children, style, variant = 'default' }) {
  return (
    <View style={[styles.card, variants[variant], style]}>
      {children}
    </View>
  );
}

const variants = {
  default: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
  },
  elevated: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    ...Spacing.shadow.md,
  },
  accent: {
    backgroundColor: Colors.primary + '15',
    borderColor: Colors.primary + '30',
    borderWidth: 1,
  },
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Spacing.radius.lg,
    padding: Spacing.base,
    overflow: 'hidden',
  },
});
