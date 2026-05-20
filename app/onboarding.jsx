import { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '../store/uiStore';
import Animated, {
  FadeIn,
  FadeInDown,
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { markOnboardingDone } from '../utils/storage';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';
import { Spacing } from '../constants/spacing';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    icon: 'library-outline',
    iconColor: Colors.primary,
    gradient: ['#1A73E820', '#0F172A'],
    title: 'Tous vos cours\nau même endroit',
    subtitle:
      'Accédez à des milliers de cours, TD et TP partagés par vos camarades. Plus besoin de chercher dans les groupes WhatsApp.',
    accent: Colors.primary,
  },
  {
    id: '2',
    icon: 'people-outline',
    iconColor: Colors.accent,
    gradient: ['#6C63FF20', '#0F172A'],
    title: 'Apprenez\nensemble',
    subtitle:
      'Posez vos questions, partagez vos connaissances et collaborez avec les étudiants de votre filière en temps réel.',
    accent: Colors.accent,
  },
  {
    id: '3',
    icon: 'trophy-outline',
    iconColor: Colors.success,
    gradient: ['#10B98120', '#0F172A'],
    title: 'Réussissez\nvos examens',
    subtitle:
      'Retrouvez tous les anciens examens classés par matière et par année. Entraînez-vous et soyez prêt le jour J.',
    accent: Colors.success,
  },
];

function PaginationDot({ index, scrollX }) {
  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const dotWidth = interpolate(scrollX.value, inputRange, [8, 24, 8], Extrapolate.CLAMP);
    const opacity = interpolate(scrollX.value, inputRange, [0.4, 1, 0.4], Extrapolate.CLAMP);
    return { width: dotWidth, opacity };
  });

  return <Animated.View style={[styles.dot, animatedStyle]} />;
}

function SlideItem({ item, index, scrollX }) {
  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const scale = interpolate(scrollX.value, inputRange, [0.85, 1, 0.85], Extrapolate.CLAMP);
    const opacity = interpolate(scrollX.value, inputRange, [0.5, 1, 0.5], Extrapolate.CLAMP);
    return { transform: [{ scale }], opacity };
  });

  return (
    <View style={styles.slide}>
      <LinearGradient
        colors={item.gradient}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <Animated.View style={[styles.iconContainer, animatedStyle]}>
        <View style={[styles.iconCircle, { shadowColor: item.accent }]}>
          <LinearGradient
            colors={[item.accent + '30', item.accent + '10']}
            style={styles.iconGradient}
          >
            <Ionicons name={item.icon} size={72} color={item.accent} />
          </LinearGradient>
        </View>
      </Animated.View>

      <Animated.View style={styles.textContainer} entering={FadeInDown.delay(200).springify()}>
        <Text style={[styles.slideTitle, { color: Colors.textPrimary }]}>{item.title}</Text>
        <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
      </Animated.View>
    </View>
  );
}

export default function OnboardingScreen() {
  const router = useRouter();
  const setOnboardingDone = useUIStore((s) => s.setOnboardingDone);
  const flatListRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const handleNext = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
    } else {
      await markOnboardingDone();
      setOnboardingDone(true);
      router.replace('/(auth)/login');
    }
  };

  const handleSkip = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await markOnboardingDone();
    router.replace('/(auth)/login');
  };

  const isLastSlide = currentIndex === SLIDES.length - 1;

  return (
    <View style={styles.container}>
      <Animated.View entering={FadeIn.duration(600)} style={styles.header}>
        <View style={styles.logoRow}>
          <View style={styles.logoIcon}>
            <Ionicons name="school" size={22} color={Colors.white} />
          </View>
          <Text style={styles.logoText}>ISI Connect</Text>
        </View>
        {!isLastSlide && (
          <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
            <Text style={styles.skipText}>Passer</Text>
          </TouchableOpacity>
        )}
      </Animated.View>

      <Animated.FlatList
        ref={flatListRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
        renderItem={({ item, index }) => (
          <SlideItem item={item} index={index} scrollX={scrollX} />
        )}
      />

      <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.footer}>
        <View style={styles.pagination}>
          {SLIDES.map((_, index) => (
            <PaginationDot key={index} index={index} scrollX={scrollX} />
          ))}
        </View>

        <TouchableOpacity
          style={[styles.nextButton, isLastSlide && styles.nextButtonLast]}
          onPress={handleNext}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={isLastSlide ? [Colors.success, '#0D9668'] : Colors.gradient.primary}
            style={styles.nextButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            {isLastSlide ? (
              <>
                <Ionicons name="rocket-outline" size={20} color={Colors.white} style={{ marginRight: 8 }} />
                <Text style={styles.nextButtonText}>Commencer</Text>
              </>
            ) : (
              <>
                <Text style={styles.nextButtonText}>Suivant</Text>
                <Ionicons name="arrow-forward" size={20} color={Colors.white} style={{ marginLeft: 8 }} />
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingTop: 56,
    paddingBottom: Spacing.md,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: Spacing.radius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Typography.sizes.md,
    color: Colors.textPrimary,
  },
  skipButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Spacing.radius.full,
    backgroundColor: Colors.surfaceLight + '60',
  },
  skipText: {
    fontFamily: 'Inter_500Medium',
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
  },

  // Slides
  slide: {
    width,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  iconContainer: {
    marginBottom: Spacing.xxxl,
  },
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    overflow: 'hidden',
    ...Spacing.shadow.lg,
  },
  iconGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 80,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textContainer: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  slideTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Typography.sizes.xxl,
    textAlign: 'center',
    lineHeight: Typography.sizes.xxl * 1.25,
  },
  slideSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: Typography.sizes.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.sizes.base * 1.7,
    maxWidth: 320,
  },

  // Footer
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: 48,
    paddingTop: Spacing.xl,
    gap: Spacing.xl,
    alignItems: 'center',
  },
  pagination: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  dot: {
    height: 8,
    borderRadius: Spacing.radius.full,
    backgroundColor: Colors.primary,
  },
  nextButton: {
    width: '100%',
    borderRadius: Spacing.radius.lg,
    overflow: 'hidden',
    ...Spacing.shadow.lg,
  },
  nextButtonLast: {
    shadowColor: Colors.success,
  },
  nextButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.base,
  },
  nextButtonText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: Typography.sizes.md,
    color: Colors.white,
  },
});
