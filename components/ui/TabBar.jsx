import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useNotificationStore } from '../../store/notificationStore';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

const TABS = [
  { key: 'index',      label: 'Accueil',    icon: 'home',         iconOutline: 'home-outline'         },
  { key: 'documents',  label: 'Cours',      icon: 'library',      iconOutline: 'library-outline'      },
  { key: 'exams',      label: 'Examens',    icon: 'document-text',iconOutline: 'document-text-outline' },
  { key: 'discussion', label: 'Discussion', icon: 'chatbubbles',  iconOutline: 'chatbubbles-outline'  },
  { key: 'profile',    label: 'Profil',     icon: 'person',       iconOutline: 'person-outline'       },
];

function TabItem({ tab, isFocused, onPress }) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(isFocused ? 1 : 0);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const showBadge = tab.key === 'discussion' && unreadCount > 0;

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedDotStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scaleX: interpolate(opacity.value, [0, 1], [0.5, 1]) }],
  }));

  const handlePress = async () => {
    scale.value = withSpring(0.85, { damping: 12 }, () => {
      scale.value = withSpring(1, { damping: 12 });
    });
    opacity.value = withTiming(1, { duration: 200 });
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const iconName = isFocused ? tab.icon : tab.iconOutline;
  const color = isFocused ? Colors.primary : Colors.textMuted;

  return (
    <TouchableOpacity
      style={styles.tabItem}
      onPress={handlePress}
      activeOpacity={1}
      accessibilityLabel={tab.label}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
    >
      <Animated.View style={[styles.iconWrapper, animatedIconStyle]}>
        {isFocused && (
          <LinearGradient
            colors={[Colors.primary + '25', Colors.accent + '15']}
            style={styles.activeBackground}
          />
        )}
        <View style={styles.iconInner}>
          <Ionicons name={iconName} size={22} color={color} />
          {showBadge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {unreadCount > 9 ? '9+' : String(unreadCount)}
              </Text>
            </View>
          )}
        </View>
      </Animated.View>

      <Text style={[styles.label, isFocused && styles.labelActive]}>
        {tab.label}
      </Text>

      {isFocused && <Animated.View style={[styles.activeDot, animatedDotStyle]} />}
    </TouchableOpacity>
  );
}

export default function TabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      <View style={styles.blur} />
      <View style={styles.inner}>
        {state.routes.map((route, index) => {
          const tab = TABS.find((t) => t.key === route.name) ?? TABS[0];
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TabItem
              key={route.key}
              tab={tab}
              isFocused={isFocused}
              onPress={onPress}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: { elevation: 16 },
    }),
  },
  blur: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.surface + 'F0',
  },
  inner: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xs,
  },

  tabItem: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingVertical: 2,
  },

  iconWrapper: {
    width: 48,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  activeBackground: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 12,
  },
  iconInner: {
    position: 'relative',
  },

  badge: {
    position: 'absolute',
    top: -6,
    right: -8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: Colors.surface,
  },
  badgeText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 9,
    color: Colors.white,
  },

  label: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: Colors.textMuted,
  },
  labelActive: {
    fontFamily: 'Inter_600SemiBold',
    color: Colors.primary,
  },

  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },
});
