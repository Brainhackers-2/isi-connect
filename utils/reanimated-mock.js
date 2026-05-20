/**
 * Shim react-native-reanimated pour Expo Go SDK 54
 * Remplace les composants animés par leurs équivalents React Native natifs
 * Les animations sont désactivées mais les composants fonctionnent correctement
 */
import React from 'react';
import { View, Text, ScrollView, FlatList, Image, Animated as RNAnimated } from 'react-native';

// Filtre les props spécifiques à Reanimated pour éviter les warnings
function makeAnimated(NativeComponent) {
  return function AnimatedShim({ entering, exiting, layout, style, ...props }) {
    return React.createElement(NativeComponent, { style, ...props });
  };
}

const Animated = {
  View: makeAnimated(View),
  Text: makeAnimated(Text),
  ScrollView: makeAnimated(ScrollView),
  FlatList: makeAnimated(FlatList),
  Image: makeAnimated(Image),
  createAnimatedComponent: (Component) => {
    return function AnimatedShim({ entering, exiting, layout, ...props }) {
      return React.createElement(Component, props);
    };
  },
};

export default Animated;

// Animation builder chainable (toutes les méthodes retournent le même objet)
const noOp = {};
const methods = ['delay','duration','springify','damping','stiffness','mass','overshootClamping',
  'restDisplacementThreshold','restSpeedThreshold','withInitialValues','easing','randomDelay',
  'rotate','reduceMotion'];
methods.forEach((m) => { noOp[m] = () => noOp; });

export const FadeIn        = noOp;
export const FadeInDown    = noOp;
export const FadeInUp      = noOp;
export const FadeOutUp     = noOp;
export const FadeOutDown   = noOp;
export const SlideInDown   = noOp;
export const SlideInUp     = noOp;
export const SlideOutDown  = noOp;
export const ZoomIn        = noOp;
export const ZoomOut       = noOp;
export const BounceIn      = noOp;
export const LightSpeedIn  = noOp;
export const FlipInX       = noOp;

// Shared values (plain objects, pas réactifs)
export const useSharedValue = (initialValue) => {
  const ref = React.useRef({ value: initialValue });
  return ref.current;
};

// Animated style (retourne un style statique)
export const useAnimatedStyle = (worklet) => {
  try {
    return worklet() || {};
  } catch {
    return {};
  }
};

// Scroll handler no-op
export const useAnimatedScrollHandler = (_handlers) => undefined;

// Animations (retournent directement la valeur cible)
export const withSpring  = (toValue, _config, _callback) => toValue;
export const withTiming  = (toValue, _config, _callback) => toValue;
export const withDelay   = (_delay, animation) => animation;
export const withSequence = (...animations) => animations[animations.length - 1];
export const withRepeat  = (animation) => animation;

// Interpolation basique
export const interpolate = (value, inputRange, outputRange) => {
  if (!inputRange || !outputRange || inputRange.length < 2) return outputRange?.[0] ?? 0;
  const [inMin, inMax] = inputRange;
  const [outMin, outMax] = outputRange;
  if (inMax === inMin) return outMin;
  const ratio = Math.min(1, Math.max(0, (value - inMin) / (inMax - inMin)));
  return outMin + ratio * (outMax - outMin);
};

export const Extrapolate = { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' };
export const Extrapolation = { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' };

// Worklet helpers
export const runOnJS  = (fn) => fn;
export const runOnUI  = (fn) => fn;
export const makeMutable = (value) => ({ value });

// useAnimatedRef
export const useAnimatedRef = () => React.createRef();

// useAnimatedReaction
export const useAnimatedReaction = () => {};

// useDerivedValue
export const useDerivedValue = (worklet) => {
  try { return { value: worklet() }; } catch { return { value: undefined }; }
};

// Easing
export const Easing = {
  linear:   (t) => t,
  ease:     (t) => t,
  bezier:   () => (t) => t,
  in:       (fn) => fn,
  out:      (fn) => fn,
  inOut:    (fn) => fn,
  elastic:  () => (t) => t,
  bounce:   (t) => t,
  back:     () => (t) => t,
  exp:      (t) => t,
  circle:   (t) => t,
  sin:      (t) => t,
  poly:     () => (t) => t,
};

// Keyboard handler
export const useAnimatedKeyboard = () => ({ height: { value: 0 }, state: { value: 0 } });
export const KeyboardState = { CLOSED: 0, OPEN: 1 };

// Scroll props for ScrollView
export const useScrollViewOffset = () => ({ value: 0 });
export const useAnimatedScrollValue = () => ({ value: 0 });
