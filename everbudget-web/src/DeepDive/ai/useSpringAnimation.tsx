/**
 * ============================================
 * USE SPRING ANIMATION - Physics-Based Animations
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * A hook for creating smooth, physics-based spring animations
 * with configurable stiffness, damping, and velocity detection.
 * 
 * @module useSpringAnimation
 * @requires framer-motion
 */

import { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import {
  useSpring,
  useMotionValue,
  useTransform,
  useVelocity,
  SpringOptions,
  MotionValue,
} from 'framer-motion';

// ============================================
// TYPES & INTERFACES
// ============================================

/**
 * Spring configuration presets
 */
export type SpringPreset = 'default' | 'gentle' | 'wobbly' | 'stiff' | 'slow' | 'responsive' | 'bounce';

/**
 * Spring configuration options
 */
export interface SpringConfig extends SpringOptions {
  /** Spring stiffness (0-1000) */
  stiffness?: number;
  /** Spring damping (0-100) */
  damping?: number;
  /** Spring mass (affects momentum) */
  mass?: number;
  /** Initial velocity */
  velocity?: number;
  /** Rest delta (when to stop animating) */
  restDelta?: number;
  /** Rest speed */
  restSpeed?: number;
}

/**
 * Velocity tracking state
 */
export interface VelocityState {
  /** Current velocity value */
  value: number;
  /** Direction of movement (-1, 0, 1) */
  direction: number;
  /** Whether velocity is above threshold */
  isFast: boolean;
  /** Peak velocity recorded */
  peak: number;
}

/**
 * Spring animation state
 */
export interface SpringAnimationState {
  /** Current animated value */
  value: number;
  /** Whether animation is active */
  isAnimating: boolean;
  /** Current velocity */
  velocity: number;
  /** Whether spring is at rest */
  isAtRest: boolean;
}

/**
 * Drag gesture state
 */
export interface DragState {
  /** Whether currently dragging */
  isDragging: boolean;
  /** Current position */
  position: number;
  /** Start position */
  startPosition: number;
  /** Drag delta */
  delta: number;
  /** Current velocity */
  velocity: number;
  /** Whether should dismiss based on threshold */
  shouldDismiss: boolean;
}

// ============================================
// SPRING PRESETS
// ============================================

/**
 * Predefined spring configurations
 */
export const SPRING_PRESETS: Record<SpringPreset, SpringConfig> = {
  default: {
    stiffness: 100,
    damping: 10,
    mass: 1,
  },
  gentle: {
    stiffness: 120,
    damping: 14,
    mass: 1,
  },
  wobbly: {
    stiffness: 180,
    damping: 12,
    mass: 1,
  },
  stiff: {
    stiffness: 260,
    damping: 20,
    mass: 1,
  },
  slow: {
    stiffness: 80,
    damping: 20,
    mass: 2,
  },
  responsive: {
    stiffness: 400,
    damping: 30,
    mass: 0.8,
  },
  bounce: {
    stiffness: 400,
    damping: 25,
    mass: 1,
  },
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Calculate spring physics values
 */
export const calculateSpring = (
  from: number,
  to: number,
  config: SpringConfig,
  time: number
): { value: number; velocity: number } => {
  const { stiffness = 100, damping = 10, mass = 1 } = config;
  
  const k = stiffness;
  const c = damping;
  const m = mass;
  
  const delta = to - from;
  const omega0 = Math.sqrt(k / m);
  const zeta = c / (2 * Math.sqrt(k * m));
  
  let value: number;
  let velocity: number;
  
  if (zeta < 1) {
    // Underdamped
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
    const envelope = Math.exp(-zeta * omega0 * time);
    value = to - envelope * (delta * Math.cos(omegaD * time));
    velocity = envelope * delta * omegaD * Math.sin(omegaD * time);
  } else if (zeta === 1) {
    // Critically damped
    const envelope = Math.exp(-omega0 * time);
    value = to - envelope * (delta * (1 + omega0 * time));
    velocity = envelope * delta * omega0 * omega0 * time;
  } else {
    // Overdamped
    const omegaD = omega0 * Math.sqrt(zeta * zeta - 1);
    const r1 = -omega0 * (zeta - omegaD);
    const r2 = -omega0 * (zeta + omegaD);
    const c2 = (delta * r1) / (r2 - r1);
    const c1 = delta - c2;
    value = to - c1 * Math.exp(r1 * time) - c2 * Math.exp(r2 * time);
    velocity = -c1 * r1 * Math.exp(r1 * time) - c2 * r2 * Math.exp(r2 * time);
  }
  
  return { value, velocity };
};

/**
 * Estimate spring duration
 */
export const estimateSpringDuration = (config: SpringConfig): number => {
  const { stiffness = 100, damping = 10, mass = 1 } = config;
  const omega0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  
  if (zeta >= 1) {
    return 4 / (zeta * omega0);
  }
  
  return 4 / (zeta * omega0);
};

/**
 * Interpolate between values
 */
export const interpolate = (
  value: number,
  inputRange: [number, number],
  outputRange: [number, number],
  clamp = true
): number => {
  const [inMin, inMax] = inputRange;
  const [outMin, outMax] = outputRange;
  
  let t = (value - inMin) / (inMax - inMin);
  
  if (clamp) {
    t = Math.max(0, Math.min(1, t));
  }
  
  return outMin + t * (outMax - outMin);
};

// ============================================
// MAIN HOOK
// ============================================

export interface UseSpringAnimationOptions {
  /** Initial value */
  initial?: number;
  /** Target value */
  target?: number;
  /** Spring configuration */
  config?: SpringConfig | SpringPreset;
  /** Velocity threshold for "fast" detection */
  velocityThreshold?: number;
  /** Callback when animation completes */
  onComplete?: () => void;
  /** Callback when animation starts */
  onStart?: () => void;
}

export interface UseSpringAnimationReturn {
  /** Current animated value (MotionValue) */
  value: MotionValue<number>;
  /** Current numeric value */
  currentValue: number;
  /** Set target value */
  setTarget: (target: number, config?: SpringConfig) => void;
  /** Get current velocity */
  velocity: number;
  /** Velocity state */
  velocityState: VelocityState;
  /** Spring configuration */
  config: SpringConfig;
  /** Whether animation is active */
  isAnimating: boolean;
  /** Stop animation */
  stop: () => void;
  /** Reset to initial value */
  reset: () => void;
}

/**
 * useSpringAnimation - Hook for physics-based spring animations
 * 
 * @param options - Animation options
 * @returns Spring animation controls and state
 * 
 * @example
 * ```tsx
 * const { value, setTarget, velocity } = useSpringAnimation({
 *   initial: 0,
 *   target: 100,
 *   config: 'responsive',
 * });
 * 
 * // Use with motion component
 * <motion.div style={{ x: value }} />
 * 
 * // Update target
 * setTarget(200);
 * ```
 */
export const useSpringAnimation = (
  options: UseSpringAnimationOptions = {}
): UseSpringAnimationReturn => {
  const {
    initial = 0,
    target: initialTarget = initial,
    config: configInput = 'default',
    velocityThreshold = 500,
    onComplete,
    onStart,
  } = options;

  // Resolve config
  const config = useMemo<SpringConfig>(() => {
    if (typeof configInput === 'string') {
      return SPRING_PRESETS[configInput] || SPRING_PRESETS.default;
    }
    return { ...SPRING_PRESETS.default, ...configInput };
  }, [configInput]);

  // Motion values
  const motionValue = useMotionValue(initial);
  const springValue = useSpring(motionValue, config);
  const velocityValue = useVelocity(springValue);

  // State
  const [currentValue, setCurrentValue] = useState(initial);
  const [isAnimating, setIsAnimating] = useState(false);
  const [velocityState, setVelocityState] = useState<VelocityState>({
    value: 0,
    direction: 0,
    isFast: false,
    peak: 0,
  });

  // Refs
  const peakVelocityRef = useRef(0);
  const animationRef = useRef<number | null>(null);

  // Subscribe to value changes
  useEffect(() => {
    const unsubscribe = springValue.on('change', (latest) => {
      setCurrentValue(latest);
    });
    return unsubscribe;
  }, [springValue]);

  // Subscribe to velocity changes
  useEffect(() => {
    const unsubscribe = velocityValue.on('change', (latest) => {
      const absVelocity = Math.abs(latest);
      const direction = latest > 0 ? 1 : latest < 0 ? -1 : 0;
      
      if (absVelocity > peakVelocityRef.current) {
        peakVelocityRef.current = absVelocity;
      }

      setVelocityState({
        value: latest,
        direction,
        isFast: absVelocity > velocityThreshold,
        peak: peakVelocityRef.current,
      });
    });
    return unsubscribe;
  }, [velocityValue, velocityThreshold]);

  // Set target value
  const setTarget = useCallback(
    (target: number, overrideConfig?: SpringConfig) => {
      peakVelocityRef.current = 0;
      
      if (overrideConfig) {
        // Create new spring with override config
        motionValue.set(target);
      } else {
        motionValue.set(target);
      }
      
      onStart?.();
      setIsAnimating(true);

      // Check for completion
      const checkComplete = () => {
        const current = springValue.get();
        const diff = Math.abs(current - target);
        
        if (diff < 0.01) {
          setIsAnimating(false);
          onComplete?.();
        } else {
          animationRef.current = requestAnimationFrame(checkComplete);
        }
      };
      
      animationRef.current = requestAnimationFrame(checkComplete);
    },
    [motionValue, springValue, onStart, onComplete]
  );

  // Stop animation
  const stop = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    springValue.stop();
    setIsAnimating(false);
  }, [springValue]);

  // Reset to initial
  const reset = useCallback(() => {
    stop();
    motionValue.set(initial);
    peakVelocityRef.current = 0;
  }, [initial, motionValue, stop]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return {
    value: springValue,
    currentValue,
    setTarget,
    velocity: velocityValue.get(),
    velocityState,
    config,
    isAnimating,
    stop,
    reset,
  };
};

// ============================================
// DRAG GESTURE HOOK
// ============================================

export interface UseDragSpringOptions {
  /** Drag axis */
  axis?: 'x' | 'y';
  /** Snap points */
  snapPoints?: number[];
  /** Dismiss threshold */
  dismissThreshold?: number;
  /** Velocity threshold for dismiss */
  velocityThreshold?: number;
  /** Spring config for snap back */
  snapConfig?: SpringConfig | SpringPreset;
  /** Callback on dismiss */
  onDismiss?: () => void;
  /** Callback on snap */
  onSnap?: (point: number) => void;
  /** Constraints */
  constraints?: { min?: number; max?: number };
}

export interface UseDragSpringReturn {
  /** Motion value for position */
  position: MotionValue<number>;
  /** Current drag state */
  dragState: DragState;
  /** Spring controls */
  controls: {
    snapTo: (point: number) => void;
    dismiss: () => void;
    reset: () => void;
  };
  /** Drag handlers */
  handlers: {
    onDragStart: () => void;
    onDrag: (info: { delta: number; velocity: number }) => void;
    onDragEnd: (info: { offset: number; velocity: number }) => void;
  };
}

/**
 * useDragSpring - Hook for drag gestures with spring physics
 * 
 * @param options - Drag options
 * @returns Drag controls and state
 */
export const useDragSpring = (
  options: UseDragSpringOptions = {}
): UseDragSpringReturn => {
  const {
    axis = 'y',
    snapPoints = [0],
    dismissThreshold = 100,
    velocityThreshold = 500,
    snapConfig = 'bounce',
    onDismiss,
    onSnap,
    constraints,
  } = options;

  const position = useMotionValue(0);
  const springPosition = useSpring(position, SPRING_PRESETS[snapConfig as SpringPreset] || SPRING_PRESETS.bounce);
  
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    position: 0,
    startPosition: 0,
    delta: 0,
    velocity: 0,
    shouldDismiss: false,
  });

  const startPositionRef = useRef(0);

  // Snap to point
  const snapTo = useCallback(
    (point: number) => {
      position.set(point);
      onSnap?.(point);
    },
    [position, onSnap]
  );

  // Dismiss
  const dismiss = useCallback(() => {
    const dismissDistance = axis === 'y' ? window.innerHeight : window.innerWidth;
    position.set(dismissDistance);
    onDismiss?.();
  }, [axis, position, onDismiss]);

  // Reset
  const reset = useCallback(() => {
    position.set(0);
  }, [position]);

  // Find nearest snap point
  const findNearestSnapPoint = useCallback(
    (currentPos: number): number => {
      if (snapPoints.length === 0) return 0;
      
      return snapPoints.reduce((closest, point) =>
        Math.abs(point - currentPos) < Math.abs(closest - currentPos) ? point : closest
      );
    },
    [snapPoints]
  );

  // Drag handlers
  const onDragStart = useCallback(() => {
    startPositionRef.current = position.get();
    setDragState((prev) => ({
      ...prev,
      isDragging: true,
      startPosition: startPositionRef.current,
    }));
  }, [position]);

  const onDrag = useCallback(
    (info: { delta: number; velocity: number }) => {
      const newPosition = position.get() + info.delta;
      
      // Apply constraints
      let constrainedPosition = newPosition;
      if (constraints) {
        constrainedPosition = Math.max(
          constraints.min ?? -Infinity,
          Math.min(constraints.max ?? Infinity, newPosition)
        );
      }
      
      position.set(constrainedPosition);
      
      setDragState((prev) => ({
        ...prev,
        position: constrainedPosition,
        delta: constrainedPosition - startPositionRef.current,
        velocity: info.velocity,
        shouldDismiss:
          Math.abs(constrainedPosition) > dismissThreshold ||
          Math.abs(info.velocity) > velocityThreshold,
      }));
    },
    [position, constraints, dismissThreshold, velocityThreshold]
  );

  const onDragEnd = useCallback(
    (info: { offset: number; velocity: number }) => {
      const currentPos = position.get();
      const shouldDismiss =
        Math.abs(currentPos) > dismissThreshold ||
        Math.abs(info.velocity) > velocityThreshold;

      setDragState((prev) => ({
        ...prev,
        isDragging: false,
        shouldDismiss,
      }));

      if (shouldDismiss) {
        dismiss();
      } else {
        const nearestPoint = findNearestSnapPoint(currentPos);
        snapTo(nearestPoint);
      }
    },
    [position, dismissThreshold, velocityThreshold, dismiss, findNearestSnapPoint, snapTo]
  );

  return {
    position: springPosition,
    dragState,
    controls: {
      snapTo,
      dismiss,
      reset,
    },
    handlers: {
      onDragStart,
      onDrag,
      onDragEnd,
    },
  };
};

// ============================================
// STAGGER ANIMATION HOOK
// ============================================

export interface UseStaggerAnimationOptions {
  /** Number of items */
  count: number;
  /** Stagger delay between items */
  staggerDelay?: number;
  /** Initial delay */
  initialDelay?: number;
  /** Spring config */
  config?: SpringConfig | SpringPreset;
}

export interface UseStaggerAnimationReturn {
  /** Get spring value for item at index */
  getSpring: (index: number) => MotionValue<number>;
  /** Trigger stagger animation */
  trigger: (direction?: 'in' | 'out') => void;
  /** Reset all springs */
  reset: () => void;
  /** Whether animation is complete */
  isComplete: boolean;
}

/**
 * useStaggerAnimation - Hook for staggered spring animations
 * 
 * @param options - Stagger options
 * @returns Stagger animation controls
 */
export const useStaggerAnimation = (
  options: UseStaggerAnimationOptions
): UseStaggerAnimationReturn => {
  const { count, staggerDelay = 0.05, initialDelay = 0, config = 'default' } = options;

  const springsRef = useRef<MotionValue<number>[]>([]);
  const [isComplete, setIsComplete] = useState(false);

  // Initialize springs
  useEffect(() => {
    springsRef.current = Array.from({ length: count }, () => useMotionValue(0));
  }, [count]);

  const trigger = useCallback(
    (direction: 'in' | 'out' = 'in') => {
      setIsComplete(false);
      
      springsRef.current.forEach((spring, index) => {
        const delay = initialDelay + index * staggerDelay;
        
        setTimeout(() => {
          spring.set(direction === 'in' ? 1 : 0);
          
          if (index === count - 1) {
            setTimeout(() => setIsComplete(true), 500);
          }
        }, delay * 1000);
      });
    },
    [count, staggerDelay, initialDelay]
  );

  const reset = useCallback(() => {
    springsRef.current.forEach((spring) => spring.set(0));
    setIsComplete(false);
  }, []);

  const getSpring = useCallback(
    (index: number) => {
      return springsRef.current[index] || useMotionValue(0);
    },
    []
  );

  return {
    getSpring,
    trigger,
    reset,
    isComplete,
  };
};

// ============================================
// BOUNCE ANIMATION HOOK
// ============================================

export interface UseBounceAnimationOptions {
  /** Number of bounces */
  bounces?: number;
  /** Bounce height */
  height?: number;
  /** Duration per bounce */
  duration?: number;
  /** Decay factor */
  decay?: number;
}

/**
 * useBounceAnimation - Hook for bounce animations
 * 
 * @param options - Bounce options
 * @returns Bounce animation controls
 */
export const useBounceAnimation = (options: UseBounceAnimationOptions = {}) => {
  const { bounces = 3, height = 20, duration = 0.4, decay = 0.6 } = options;
  
  const value = useMotionValue(0);
  const [isBouncing, setIsBouncing] = useState(false);

  const bounce = useCallback(() => {
    if (isBouncing) return;
    
    setIsBouncing(true);
    let currentHeight = height;
    let currentDuration = duration;

    const performBounce = (bounceIndex: number) => {
      if (bounceIndex >= bounces) {
        value.set(0);
        setIsBouncing(false);
        return;
      }

      // Go up
      value.set(-currentHeight);
      
      setTimeout(() => {
        // Come down
        value.set(0);
        
        // Decay for next bounce
        currentHeight *= decay;
        currentDuration *= decay;
        
        setTimeout(() => performBounce(bounceIndex + 1), currentDuration * 1000);
      }, currentDuration * 1000);
    };

    performBounce(0);
  }, [bounces, height, duration, decay, value, isBouncing]);

  return {
    value,
    bounce,
    isBouncing,
  };
};

// ============================================
// DEFAULT EXPORT
// ============================================

export default useSpringAnimation;
