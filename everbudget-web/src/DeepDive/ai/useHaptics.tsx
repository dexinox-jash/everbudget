/**
 * ============================================
 * USE HAPTICS - Haptic Feedback Hook
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * A comprehensive hook for haptic feedback using the Web Vibration API
 * with graceful fallbacks for unsupported devices.
 * 
 * @module useHaptics
 * @requires react
 */

import { useCallback, useEffect, useRef, useState } from 'react';

// ============================================
// TYPES & INTERFACES
// ============================================

/**
 * Haptic intensity levels
 */
export type HapticIntensity = 'light' | 'medium' | 'heavy' | 'soft' | 'rigid';

/**
 * Predefined haptic patterns
 */
export type HapticPattern = 'success' | 'error' | 'warning' | 'selection' | 'swipe' | 'tap' | 'longPress' | 'notification';

/**
 * Custom haptic pattern definition
 */
export interface HapticPatternDefinition {
  /** Vibration pattern in ms (alternating on/off) */
  pattern: number | number[];
  /** Optional intensity modifier (0-1) */
  intensity?: number;
  /** Description for debugging */
  description?: string;
}

/**
 * Haptic configuration options
 */
export interface HapticConfig {
  /** Whether haptics are enabled */
  enabled: boolean;
  /** Default intensity level */
  defaultIntensity: HapticIntensity;
  /** Whether to use reduced motion preference */
  respectReducedMotion: boolean;
  /** Custom patterns */
  customPatterns?: Record<string, HapticPatternDefinition>;
}

/**
 * Haptic feedback state
 */
export interface HapticState {
  /** Whether the device supports vibration */
  isSupported: boolean;
  /** Whether haptics are currently enabled */
  isEnabled: boolean;
  /** Last error message if any */
  lastError: string | null;
}

// ============================================
// DEFAULT CONFIGURATIONS
// ============================================

/**
 * Standard haptic patterns (in milliseconds)
 * Patterns alternate between vibration duration and pause
 */
export const HAPTIC_PATTERNS: Record<HapticPattern, HapticPatternDefinition> = {
  light: { pattern: 10, description: 'Subtle feedback' },
  medium: { pattern: 20, description: 'Standard feedback' },
  heavy: { pattern: 30, description: 'Strong feedback' },
  success: { pattern: [10, 50, 10], description: 'Success confirmation' },
  error: { pattern: [30, 30, 30], description: 'Error notification' },
  warning: { pattern: [20, 40, 20], description: 'Warning alert' },
  selection: { pattern: 5, description: 'Selection change' },
  swipe: { pattern: 5, description: 'Swipe gesture' },
  tap: { pattern: 10, description: 'Button tap' },
  longPress: { pattern: [10, 20, 20], description: 'Long press' },
  notification: { pattern: [10, 100, 10, 100, 10], description: 'Notification alert' },
};

/**
 * iOS-style haptic feedback intensities
 * These map to different vibration patterns for non-iOS devices
 */
const INTENSITY_PATTERNS: Record<HapticIntensity, number[]> = {
  light: [10],
  medium: [20],
  heavy: [30],
  soft: [15, 5, 10], // Softer, more nuanced pattern
  rigid: [25, 10, 15], // Sharp, crisp pattern
};

/**
 * Default configuration
 */
const DEFAULT_CONFIG: HapticConfig = {
  enabled: true,
  defaultIntensity: 'medium',
  respectReducedMotion: true,
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Check if the device supports vibration API
 */
export const isVibrationSupported = (): boolean => {
  return typeof navigator !== 'undefined' && 'vibrate' in navigator;
};

/**
 * Check if user prefers reduced motion
 */
export const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Normalize pattern to array format
 */
const normalizePattern = (pattern: number | number[]): number[] => {
  return Array.isArray(pattern) ? pattern : [pattern];
};

/**
 * Scale pattern by intensity factor
 */
const scalePattern = (pattern: number[], intensity: number): number[] => {
  if (intensity === 1) return pattern;
  return pattern.map((duration, index) => {
    // Only scale vibration durations (even indices), not pauses
    if (index % 2 === 0) {
      return Math.max(1, Math.round(duration * intensity));
    }
    return duration;
  });
};

// ============================================
// MAIN HOOK
// ============================================

export interface UseHapticsReturn {
  /** Trigger a haptic pattern */
  trigger: (pattern: HapticPattern | number | number[], intensity?: number) => void;
  /** Trigger intensity-based haptic */
  impact: (intensity?: HapticIntensity) => void;
  /** Trigger notification haptic */
  notify: (type: 'success' | 'error' | 'warning') => void;
  /** Trigger selection haptic */
  selection: () => void;
  /** Trigger gesture haptic */
  gesture: (type: 'swipe' | 'tap' | 'longPress') => void;
  /** Enable/disable haptics */
  setEnabled: (enabled: boolean) => void;
  /** Current haptic state */
  state: HapticState;
  /** Check if supported */
  supported: boolean;
  /** Register a custom pattern */
  registerPattern: (name: string, pattern: HapticPatternDefinition) => void;
}

/**
 * useHaptics - Hook for haptic feedback
 * 
 * @param config - Configuration options
 * @returns Haptic control methods and state
 * 
 * @example
 * ```tsx
 * const { trigger, impact, notify } = useHaptics();
 * 
 * // Trigger a pattern
 * trigger('success');
 * 
 * // Trigger intensity-based feedback
 * impact('heavy');
 * 
 * // Trigger notification
 * notify('error');
 * ```
 */
export const useHaptics = (config: Partial<HapticConfig> = {}): UseHapticsReturn => {
  const mergedConfig = { ...DEFAULT_CONFIG, ...config };
  const customPatternsRef = useRef<Record<string, HapticPatternDefinition>>(
    mergedConfig.customPatterns || {}
  );

  const [state, setState] = useState<HapticState>({
    isSupported: isVibrationSupported(),
    isEnabled: mergedConfig.enabled,
    lastError: null,
  });

  // Update enabled state when config changes
  useEffect(() => {
    setState((prev) => ({ ...prev, isEnabled: mergedConfig.enabled }));
  }, [mergedConfig.enabled]);

  /**
   * Core trigger function
   */
  const trigger = useCallback(
    (pattern: HapticPattern | number | number[], intensity: number = 1) => {
      // Check if haptics are enabled and supported
      if (!state.isEnabled || !state.isSupported) {
        return;
      }

      // Respect reduced motion preference
      if (mergedConfig.respectReducedMotion && prefersReducedMotion()) {
        return;
      }

      try {
        let patternToUse: number[];

        // Handle different pattern types
        if (typeof pattern === 'string') {
          // Check custom patterns first
          const customPattern = customPatternsRef.current[pattern];
          if (customPattern) {
            patternToUse = normalizePattern(customPattern.pattern);
            intensity = customPattern.intensity || intensity;
          } else {
            const predefinedPattern = HAPTIC_PATTERNS[pattern];
            if (predefinedPattern) {
              patternToUse = normalizePattern(predefinedPattern.pattern);
            } else {
              console.warn(`[useHaptics] Unknown pattern: ${pattern}`);
              return;
            }
          }
        } else {
          patternToUse = normalizePattern(pattern);
        }

        // Apply intensity scaling
        const finalPattern = scalePattern(patternToUse, intensity);

        // Trigger vibration
        const success = navigator.vibrate(finalPattern);

        if (!success) {
          setState((prev) => ({
            ...prev,
            lastError: 'Vibration was blocked or failed',
          }));
        }
      } catch (error) {
        setState((prev) => ({
          ...prev,
          lastError: error instanceof Error ? error.message : 'Unknown error',
        }));
      }
    },
    [state.isEnabled, state.isSupported, mergedConfig.respectReducedMotion]
  );

  /**
   * Trigger intensity-based impact
   */
  const impact = useCallback(
    (intensity: HapticIntensity = mergedConfig.defaultIntensity) => {
      const pattern = INTENSITY_PATTERNS[intensity];
      trigger(pattern);
    },
    [trigger, mergedConfig.defaultIntensity]
  );

  /**
   * Trigger notification haptic
   */
  const notify = useCallback(
    (type: 'success' | 'error' | 'warning') => {
      const patternMap: Record<string, HapticPattern> = {
        success: 'success',
        error: 'error',
        warning: 'warning',
      };
      trigger(patternMap[type]);
    },
    [trigger]
  );

  /**
   * Trigger selection haptic
   */
  const selection = useCallback(() => {
    trigger('selection');
  }, [trigger]);

  /**
   * Trigger gesture haptic
   */
  const gesture = useCallback(
    (type: 'swipe' | 'tap' | 'longPress') => {
      const patternMap: Record<string, HapticPattern> = {
        swipe: 'swipe',
        tap: 'tap',
        longPress: 'longPress',
      };
      trigger(patternMap[type]);
    },
    [trigger]
  );

  /**
   * Enable/disable haptics
   */
  const setEnabled = useCallback((enabled: boolean) => {
    setState((prev) => ({ ...prev, isEnabled: enabled }));
  }, []);

  /**
   * Register a custom pattern
   */
  const registerPattern = useCallback((name: string, pattern: HapticPatternDefinition) => {
    customPatternsRef.current[name] = pattern;
  }, []);

  return {
    trigger,
    impact,
    notify,
    selection,
    gesture,
    setEnabled,
    state,
    supported: state.isSupported,
    registerPattern,
  };
};

// ============================================
// CONVENIENCE HOOKS
// ============================================

/**
 * useHapticFeedback - Simplified haptic hook for common use cases
 * 
 * @returns Object with common haptic triggers
 */
export const useHapticFeedback = () => {
  const haptics = useHaptics();

  return {
    /** Light tap feedback */
    tap: () => haptics.trigger('tap'),
    /** Medium impact feedback */
    impact: () => haptics.impact('medium'),
    /** Success notification */
    success: () => haptics.notify('success'),
    /** Error notification */
    error: () => haptics.notify('error'),
    /** Selection change feedback */
    select: () => haptics.selection(),
    /** Swipe gesture feedback */
    swipe: () => haptics.gesture('swipe'),
    /** Long press feedback */
    longPress: () => haptics.gesture('longPress'),
    /** Check if supported */
    supported: haptics.supported,
  };
};

/**
 * useButtonHaptics - Haptic feedback specifically for buttons
 * 
 * @returns Haptic handlers for button interactions
 */
export const useButtonHaptics = () => {
  const haptics = useHaptics();

  return {
    /** On button press */
    onPress: () => haptics.trigger('tap'),
    /** On button long press */
    onLongPress: () => haptics.gesture('longPress'),
    /** On button hover (desktop) */
    onHover: () => haptics.trigger('selection'),
  };
};

/**
 * useGestureHaptics - Haptic feedback for gesture-based interactions
 * 
 * @returns Haptic handlers for gestures
 */
export const useGestureHaptics = () => {
  const haptics = useHaptics();

  return {
    /** On swipe start */
    onSwipeStart: () => haptics.trigger('light'),
    /** On swipe complete */
    onSwipeComplete: () => haptics.impact('medium'),
    /** On swipe cancel */
    onSwipeCancel: () => haptics.trigger('selection'),
    /** On drag start */
    onDragStart: () => haptics.trigger('light'),
    /** On drag end */
    onDragEnd: (dismissed: boolean) => {
      if (dismissed) {
        haptics.impact('medium');
      } else {
        haptics.trigger('selection');
      }
    },
    /** On snap to position */
    onSnap: () => haptics.impact('light'),
  };
};

// ============================================
// HOC FOR COMPONENT INTEGRATION
// ============================================

/**
 * withHaptics - HOC to add haptic feedback to any component
 * 
 * @param Component - Component to wrap
 * @param hapticConfig - Haptic configuration for the component
 * @returns Wrapped component with haptic props
 */
export const withHaptics = <P extends object>(
  Component: React.ComponentType<P>,
  hapticConfig: {
    onPress?: HapticPattern | number[];
    onLongPress?: HapticPattern | number[];
    intensity?: number;
  } = {}
) => {
  const WrappedComponent: React.FC<P & { disableHaptics?: boolean }> = (props) => {
    const haptics = useHaptics();
    const { disableHaptics, ...restProps } = props;

    const handlePress = useCallback(() => {
      if (!disableHaptics && hapticConfig.onPress) {
        haptics.trigger(hapticConfig.onPress, hapticConfig.intensity);
      }
    }, [disableHaptics, haptics]);

    const handleLongPress = useCallback(() => {
      if (!disableHaptics && hapticConfig.onLongPress) {
        haptics.trigger(hapticConfig.onLongPress, hapticConfig.intensity);
      }
    }, [disableHaptics, haptics]);

    return (
      <Component
        {...(restProps as P)}
        onPress={handlePress}
        onLongPress={handleLongPress}
      />
    );
  };

  WrappedComponent.displayName = `withHaptics(${Component.displayName || Component.name})`;
  return WrappedComponent;
};

// ============================================
// DEFAULT EXPORT
// ============================================

export default useHaptics;
