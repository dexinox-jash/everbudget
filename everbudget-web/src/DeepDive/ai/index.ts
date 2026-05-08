/**
 * ============================================
 * AI & INTERACTIONS MODULE
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * AI companion and interaction system for EverBudget.
 * Includes EveOrb, ChatInterface, InsightCards, haptics,
 * and spring animations.
 */

// ============================================
// COMPONENTS
// ============================================

export { EveOrb, type EveOrbProps } from './EveOrb';
export { ChatInterface, type ChatInterfaceProps, type Message, type Suggestion, type MessageAction } from './ChatInterface';
export { InsightCard, type InsightCardProps, type Insight, type InsightType, useInsights } from './InsightCard';

// ============================================
// CONTEXT PROVIDER
// ============================================

export {
  AIProvider,
  useAI,
  type AIProviderProps,
  type AIContextValue,
  type AIState,
  type Conversation,
} from './AIProvider';

// ============================================
// HOOKS
// ============================================

export {
  useHaptics,
  useHapticFeedback,
  useButtonHaptics,
  useGestureHaptics,
  withHaptics,
  type UseHapticsReturn,
  type HapticPattern,
  type HapticIntensity,
  type HapticConfig,
  type HapticState,
  type HapticPatternDefinition,
  HAPTIC_PATTERNS,
  isVibrationSupported,
  prefersReducedMotion,
} from './useHaptics';

export {
  useSpringAnimation,
  useDragSpring,
  useStaggerAnimation,
  useBounceAnimation,
  type UseSpringAnimationOptions,
  type UseSpringAnimationReturn,
  type UseDragSpringOptions,
  type UseDragSpringReturn,
  type UseStaggerAnimationOptions,
  type UseStaggerAnimationReturn,
  type SpringConfig,
  type SpringPreset,
  type VelocityState,
  type DragState,
  SPRING_PRESETS,
  calculateSpring,
  estimateSpringDuration,
  interpolate,
} from './useSpringAnimation';

// ============================================
// ANIMATION CONFIGURATIONS
// ============================================

/**
 * Eve Orb breathing animation configuration
 */
export const breatheConfig = {
  scale: [1, 1.05, 1],
  duration: 4,
  ease: 'easeInOut',
  repeat: Infinity,
} as const;

/**
 * Thinking ripples animation configuration
 */
export const rippleConfig = {
  duration: 2,
  repeat: Infinity,
  stagger: 0.3,
} as const;

/**
 * Chat slide up animation configuration
 */
export const chatSlideConfig = {
  type: 'spring',
  stiffness: 300,
  damping: 30,
} as const;

/**
 * Drag dismiss configuration
 */
export const dragConfig = {
  threshold: 100,
  velocity: 500,
  bounce: {
    stiffness: 400,
    damping: 25,
  },
} as const;

/**
 * Haptic feedback patterns
 */
export const hapticPatterns = {
  light: [10],
  medium: [20],
  heavy: [30],
  success: [10, 50, 10],
  error: [30, 30, 30],
  swipe: [5],
} as const;

// ============================================
// DEFAULT EXPORT
// ============================================

export default {
  breatheConfig,
  rippleConfig,
  chatSlideConfig,
  dragConfig,
  hapticPatterns,
};
