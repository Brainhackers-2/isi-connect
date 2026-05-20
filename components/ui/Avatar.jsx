import { View, Text, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getInitials } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';

export default function Avatar({ uri, name, size = 40, style }) {
  const initials = getInitials(name ?? '');
  const radius = size * 0.3;
  const fontSize = size * 0.35;

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[{ width: size, height: size, borderRadius: radius }, style]}
      />
    );
  }

  return (
    <LinearGradient
      colors={Colors.gradient.primary}
      style={[{ width: size, height: size, borderRadius: radius, alignItems: 'center', justifyContent: 'center' }, style]}
    >
      <Text style={{ fontFamily: Typography.fonts.heading, fontSize, color: Colors.white }}>
        {initials}
      </Text>
    </LinearGradient>
  );
}
