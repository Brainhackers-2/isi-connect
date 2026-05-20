import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as WebBrowser from 'expo-web-browser';
import { formatDate, formatFileSize } from '../../utils/formatters';
import { CATEGORIES } from '../../constants/categories';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

export default function DocumentCard({ item, index = 0, compact = false }) {
  const category = CATEGORIES.find((c) => c.id === item.category_id) ?? CATEGORIES[5];

  const handleOpen = async () => {
    if (item.file_url) {
      await WebBrowser.openBrowserAsync(item.file_url);
    }
  };

  return (
    <Animated.View entering={FadeInDown.delay(index * 60).springify()}>
      <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={handleOpen}>
        <View style={[styles.fileIcon, { backgroundColor: category.color + '20' }]}>
          <Ionicons name="document-text" size={22} color={category.color} />
        </View>

        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          <View style={styles.meta}>
            <View style={[styles.catPill, { backgroundColor: category.color + '20' }]}>
              <Ionicons name={category.icon} size={10} color={category.color} />
              <Text style={[styles.catLabel, { color: category.color }]}>{category.label}</Text>
            </View>
            {item.file_size && (
              <Text style={styles.metaText}>{formatFileSize(item.file_size)}</Text>
            )}
            <Text style={styles.metaText}>{formatDate(item.created_at)}</Text>
          </View>
          {item.profiles && (
            <Text style={styles.author} numberOfLines={1}>
              Partagé par {item.profiles.full_name}
            </Text>
          )}
        </View>

        <View style={styles.downloadBtn}>
          <Ionicons name="arrow-down-circle-outline" size={24} color={Colors.primary} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Spacing.radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
    ...Spacing.shadow.sm,
  },
  fileIcon: {
    width: 46, height: 46, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  content: { flex: 1, gap: 5 },
  title: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: Typography.sizes.base,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: Spacing.sm },
  catPill: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    paddingHorizontal: Spacing.sm, paddingVertical: 2,
    borderRadius: Spacing.radius.full,
  },
  catLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 10 },
  metaText: { fontFamily: 'Inter_400Regular', fontSize: 10, color: Colors.textMuted },
  author: { fontFamily: 'Inter_400Regular', fontSize: 10, color: Colors.textMuted },
  downloadBtn: { padding: Spacing.xs },
});
