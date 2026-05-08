/**
 * ============================================
 * USE SWIPE GESTURE HOOK
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Custom hook for detecting swipe gestures with:
 * - Configurable threshold
 * - Velocity detection
 * - Direction handling
 * - Spring physics integration
 * - Haptic feedback support
 * - Reduced motion support
 */

import { useCallback, useRef, useState, useEffect } from 'react';

// ============================================
// TYPES
// ============================================

export type SwipeDirection = 'left' | 'right' | 'up' | 'down' | 'none';

export interface SwipeConfig {
  /** Minimum distance (px) to trigger a swipe */
  threshold?: number;
  /** Minimum velocity (px/ms) to trigger a swipe */
  velocityThreshold?: number;
  /** Maximum time (ms) for a swipe gesture */
  maxDuration?: number;
  /** Angle tolerance for direction detection (degrees) */
  angleTolerance?: number;
  /** Enable haptic feedback */
  hapticFeedback?: boolean;
  /** Spring configuration for release animation */
  spring?: {
    stiffness?: number;
    damping?: number;
    mass?: number;
  };
}

export interface SwipeState {
  /** Current swipe direction */
  direction: SwipeDirection;
  /** Current drag position X */
  deltaX: number;
  /** Current drag position Y */
  deltaY: number;
  /** Total drag distance */
  distance: number;
  /** Current velocity X */
  velocityX: number;
  /** Current velocity Y */
  velocityY: number;
  /** Whether threshold has been crossed */
  thresholdCrossed: boolean;
  /** Progress from 0 to 1 based on threshold */
  progress: number;
  /** Whether currently dragging */
  isDragging: boolean;
  /** Start position X */
  startX: number;
  /** Start position Y */
  startY: number;
}

export interface SwipeHandlers {
  /** Called when swipe starts */
  onSwipeStart?: (state: SwipeState) => void;
  /** Called during swipe with current state */
  onSwipeMove?: (state: SwipeState) => void;
  /** Called when swipe ends */
  onSwipeEnd?: (state: SwipeState, completed: boolean) => void;
  /** Called when threshold is crossed */
  onThresholdCross?: (direction: SwipeDirection) => void;
  /** Called on left swipe completion */
  onSwipeLeft?: () => void;
  /** Called on right swipe completion */
  onSwipeRight?: () => void;
  /** Called on up swipe completion */
  onSwipeUp?: () => void;
  /** Called on down swipe completion */
  onSwipeDown?: () => void;
}

export interface UseSwipeGestureReturn {
  /** Current swipe state */
  state: SwipeState;
  /** Bind these to your element */
  binders: {
    onTouchStart: (e: TouchEvent | React.TouchEvent) => void;
    onTouchMove: (e: TouchEvent | React.TouchEvent) => void;
    onTouchEnd: (e: TouchEvent | React.TouchEvent) => void;
    onMouseDown: (e: MouseEvent | React.MouseEvent) => void;
    onMouseMove: (e: MouseEvent | React.MouseEvent) => void;
    onMouseUp: (e: MouseEvent | React.MouseEvent) => void;
    onMouseLeave: (e: MouseEvent | React.MouseEvent) => void;
  };
  /** Reset swipe state */
  reset: () => void;
  /** Check if swipe is active */
  isActive: boolean;
}

// ============================================
// DEFAULT CONFIG
// ============================================

const DEFAULT_CONFIG: Required<SwipeConfig> = {
  threshold: 100,
  velocityThreshold: 0.3,
  maxDuration: 500,
  angleTolerance: 30,
  hapticFeedback: true,
  spring: {
    stiffness: 500,
    damping: 30,
    mass: 1,
  },
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Calculate angle between two points
 */
function calculateAngle(deltaX: number, deltaY: number): number {
  return (Math.atan2(deltaY, deltaX) * 180) / Math.PI;
}

/**
 * Determine swipe direction from angle
 */
function getDirectionFromAngle(angle: number, tolerance: number): SwipeDirection {
  // Normalize angle to 0-360
  const normalized = ((angle % 360) + 360) % 360;
  
  // Right: -tolerance to +tolerance (or 360-tolerance to 360)
  if (normalized <= tolerance || normalized >= 360 - tolerance) {
    return 'right';
  }
  // Left: 180-tolerance to 180+tolerance
  if (normalized >= 180 - tolerance && normalized <= 180 + tolerance) {
    return 'left';
  }
  // Up: 270-tolerance to 270+tolerance
  if (normalized >= 270 - tolerance && normalized <= 270 + tolerance) {
    return 'up';
  }
  // Down: 90-tolerance to 90+tolerance
  if (normalized >= 90 - tolerance && normalized <= 90 + tolerance) {
    return 'down';
  }
  
  return 'none';
}

/**
 * Trigger haptic feedback if available
 */
function triggerHaptic(type: 'light' | 'medium' | 'heavy' = 'light'): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    const patterns: Record<string, number | number[]> = {
      light: 10,
      medium: 20,
      heavy: 30,
    };
    navigator.vibrate(patterns[type]);
  }
}

/**
 * Check if reduced motion is preferred
 */
function useReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return reducedMotion;
}

// ============================================
// MAIN HOOK
// ============================================

export function useSwipeGesture(
  config: SwipeConfig = {},
  handlers: SwipeHandlers = {}
): UseSwipeGestureReturn {
  const mergedConfig = { ...DEFAULT_CONFIG, ...config };
  const prefersReducedMotion = useReducedMotion();
  
  // Refs for tracking
  const startTimeRef = useRef<number>(0);
  const startXRef = useRef<number>(0);
  const startYRef = useRef<number>(0);
  const lastXRef = useRef<number>(0);
  const lastYRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const thresholdTriggeredRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const elementRef = useRef<HTMLElement | null>(null);

  // State
  const [state, setState] = useState<SwipeState>({
    direction: 'none',
    deltaX: 0,
    deltaY: 0,
    distance: 0,
    velocityX: 0,
    velocityY: 0,
    thresholdCrossed: false,
    progress: 0,
    isDragging: false,
    startX: 0,
    startY: 0,
  });

  // Update state helper
  const updateState = useCallback((updates: Partial<SwipeState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  // Reset state
  const reset = useCallback(() => {
    startTimeRef.current = 0;
    startXRef.current = 0;
    startYRef.current = 0;
    lastXRef.current = 0;
    lastYRef.current = 0;
    lastTimeRef.current = 0;
    thresholdTriggeredRef.current = false;
    isDraggingRef.current = false;
    
    setState({
      direction: 'none',
      deltaX: 0,
      deltaY: 0,
      distance: 0,
      velocityX: 0,
      velocityY: 0,
      thresholdCrossed: false,
      progress: 0,
      isDragging: false,
      startX: 0,
      startY: 0,
    });
  }, []);

  // Handle swipe start
  const handleStart = useCallback((clientX: number, clientY: number) => {
    const now = Date.now();
    
    startTimeRef.current = now;
    startXRef.current = clientX;
    startYRef.current = clientY;
    lastXRef.current = clientX;
    lastYRef.current = clientY;
    lastTimeRef.current = now;
    thresholdTriggeredRef.current = false;
    isDraggingRef.current = true;

    const newState: SwipeState = {
      direction: 'none',
      deltaX: 0,
      deltaY: 0,
      distance: 0,
      velocityX: 0,
      velocityY: 0,
      thresholdCrossed: false,
      progress: 0,
      isDragging: true,
      startX: clientX,
      startY: clientY,
    };

    setState(newState);
    handlers.onSwipeStart?.(newState);
  }, [handlers]);

  // Handle swipe move
  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isDraggingRef.current) return;

    const now = Date.now();
    const deltaX = clientX - startXRef.current;
    const deltaY = clientY - startYRef.current;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    // Calculate velocity
    const dt = now - lastTimeRef.current;
    const velocityX = dt > 0 ? (clientX - lastXRef.current) / dt : 0;
    const velocityY = dt > 0 ? (clientY - lastYRef.current) / dt : 0;

    // Determine direction
    const angle = calculateAngle(deltaX, deltaY);
    const direction = getDirectionFromAngle(angle, mergedConfig.angleTolerance);

    // Calculate progress
    const progress = Math.min(distance / mergedConfig.threshold, 1);
    const thresholdCrossed = distance >= mergedConfig.threshold;

    // Trigger haptic on threshold cross
    if (thresholdCrossed && !thresholdTriggeredRef.current && mergedConfig.hapticFeedback && !prefersReducedMotion) {
      triggerHaptic('light');
      thresholdTriggeredRef.current = true;
      handlers.onThresholdCross?.(direction);
    }

    // Update refs
    lastXRef.current = clientX;
    lastYRef.current = clientY;
    lastTimeRef.current = now;

    const newState: SwipeState = {
      direction,
      deltaX,
      deltaY,
      distance,
      velocityX,
      velocityY,
      thresholdCrossed,
      progress,
      isDragging: true,
      startX: startXRef.current,
      startY: startYRef.current,
    };

    setState(newState);
    handlers.onSwipeMove?.(newState);
  }, [handlers, mergedConfig, prefersReducedMotion]);

  // Handle swipe end
  const handleEnd = useCallback(() => {
    if (!isDraggingRef.current) return;

    const duration = Date.now() - startTimeRef.current;
    const velocity = Math.sqrt(state.velocityX * state.velocityX + state.velocityY * state.velocityY);
    
    // Determine if swipe completed based on threshold or velocity
    const completedByDistance = state.distance >= mergedConfig.threshold;
    const completedByVelocity = velocity >= mergedConfig.velocityThreshold;
    const completed = completedByDistance || completedByVelocity;

    // Trigger appropriate handler
    if (completed) {
      switch (state.direction) {
        case 'left':
          handlers.onSwipeLeft?.();
          break;
        case 'right':
          handlers.onSwipeRight?.();
          break;
        case 'up':
          handlers.onSwipeUp?.();
          break;
        case 'down':
          handlers.onSwipeDown?.();
          break;
      }
    }

    handlers.onSwipeEnd?.(state, completed);

    isDraggingRef.current = false;
    updateState({ isDragging: false });
  }, [state, handlers, mergedConfig, updateState]);

  // Touch event handlers
  const onTouchStart = useCallback((e: TouchEvent | React.TouchEvent) => {
    const touch = 'touches' in e ? e.touches[0] : e.nativeEvent.touches[0];
    handleStart(touch.clientX, touch.clientY);
  }, [handleStart]);

  const onTouchMove = useCallback((e: TouchEvent | React.TouchEvent) => {
    const touch = 'touches' in e ? e.touches[0] : e.nativeEvent.touches[0];
    handleMove(touch.clientX, touch.clientY);
  }, [handleMove]);

  const onTouchEnd = useCallback(() => {
    handleEnd();
  }, [handleEnd]);

  // Mouse event handlers
  const onMouseDown = useCallback((e: MouseEvent | React.MouseEvent) => {
    handleStart(e.clientX, e.clientY);
  }, [handleStart]);

  const onMouseMove = useCallback((e: MouseEvent | React.MouseEvent) => {
    handleMove(e.clientX, e.clientY);
  }, [handleMove]);

  const onMouseUp = useCallback(() => {
    handleEnd();
  }, [handleEnd]);

  const onMouseLeave = useCallback(() => {
    if (isDraggingRef.current) {
      handleEnd();
    }
  }, [handleEnd]);

  // Global event listeners for mouse (to handle drag outside element)
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (isDraggingRef.current) {
        handleMove(e.clientX, e.clientY);
      }
    };

    const handleGlobalMouseUp = () => {
      if (isDraggingRef.current) {
        handleEnd();
      }
    };

    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseup', handleGlobalMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [handleMove, handleEnd]);

  return {
    state,
    binders: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onMouseDown,
      onMouseMove,
      onMouseUp,
      onMouseLeave,
    },
    reset,
    isActive: state.isDragging,
  };
}

// ============================================
// SPRING ANIMATION UTILITIES
// ============================================

export interface SpringAnimation {
  current: number;
  velocity: number;
  target: number;
}

/**
 * Create a spring animation configuration
 */
export function createSpring(
  stiffness: number = 500,
  damping: number = 30,
  mass: number = 1
) {
  return {
    stiffness,
    damping,
    mass,
    // Calculate next value based on spring physics
    step: (current: number, velocity: number, target: number, dt: number): { value: number; velocity: number } => {
      const displacement = current - target;
      const springForce = -stiffness * displacement;
      const dampingForce = -damping * velocity;
      const acceleration = (springForce + dampingForce) / mass;
      
      const newVelocity = velocity + acceleration * dt;
      const newValue = current + newVelocity * dt;
      
      return { value: newValue, velocity: newVelocity };
    },
    // Check if spring has settled
    isSettled: (velocity: number, displacement: number): boolean => {
      return Math.abs(velocity) < 0.01 && Math.abs(displacement) < 0.01;
    },
  };
}

/**
 * Hook for spring-based animation
 */
export function useSpringAnimation(
  targetValue: number,
  config: { stiffness?: number; damping?: number; mass?: number } = {}
): number {
  const { stiffness = 500, damping = 30, mass = 1 } = config;
  const [currentValue, setCurrentValue] = useState(targetValue);
  const animationRef = useRef<number>();
  const stateRef = useRef({ current: targetValue, velocity: 0 });

  useEffect(() => {
    const spring = createSpring(stiffness, damping, mass);
    
    const animate = () => {
      const { current, velocity } = stateRef.current;
      const result = spring.step(current, velocity, targetValue, 0.016); // ~60fps
      
      stateRef.current = result;
      setCurrentValue(result.value);
      
      const displacement = result.value - targetValue;
      if (!spring.isSettled(result.velocity, displacement)) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [targetValue, stiffness, damping, mass]);

  return currentValue;
}

// ============================================
// EXPORTS
// ============================================

export default useSwipeGesture;
