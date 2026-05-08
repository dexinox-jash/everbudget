/**
 * ============================================
 * USE ANIMATED NUMBER HOOK
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Custom hook for smooth count-up number animations.
 * Supports spring-based and duration-based animations.
 * GPU-accelerated with requestAnimationFrame.
 */

import { useState, useEffect, useRef, useCallback } from 'react';

// ============================================
// TYPES
// ============================================

export interface AnimatedNumberOptions {
  /** Target value to animate to */
  value: number;
  /** Animation duration in seconds */
  duration?: number;
  /** Delay before animation starts (seconds) */
  delay?: number;
  /** Custom easing function */
  ease?: (t: number) => number;
  /** Number of decimal places */
  decimals?: number;
  /** Whether to start animation immediately */
  startOnMount?: boolean;
  /** Callback when animation completes */
  onComplete?: () => void;
  /** Prefix (e.g., currency symbol) */
  prefix?: string;
  /** Suffix (e.g., %) */
  suffix?: string;
  /** Whether to use locale formatting */
  useLocale?: boolean;
  /** Locale string for formatting */
  locale?: string;
}

export interface AnimatedNumberReturn {
  /** Current animated value */
  value: number;
  /** Formatted display value */
  displayValue: string;
  /** Whether animation is in progress */
  isAnimating: boolean;
  /** Start the animation */
  start: () => void;
  /** Reset to initial state */
  reset: () => void;
  /** Stop the animation */
  stop: () => void;
}

// ============================================
// EASING FUNCTIONS
// ============================================

/**
 * easeOutExpo - Fast start, slow end
 * Perfect for count-up animations
 */
export const easeOutExpo = (t: number): number => {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
};

/**
 * easeOutQuart - Smooth deceleration
 */
export const easeOutQuart = (t: number): number => {
  return 1 - Math.pow(1 - t, 4);
};

/**
 * easeOutCubic - Moderate deceleration
 */
export const easeOutCubic = (t: number): number => {
  return 1 - Math.pow(1 - t, 3);
};

/**
 * easeInOutCubic - Smooth acceleration and deceleration
 */
export const easeInOutCubic = (t: number): number => {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

/**
 * Linear - Constant speed
 */
export const linear = (t: number): number => t;

/**
 * Spring-like easing (damped harmonic oscillator approximation)
 */
export const spring = (t: number, tension: number = 0.5): number => {
  const damping = 0.8;
  const omega = Math.sqrt(1 - damping * damping);
  const envelope = Math.exp(-damping * t * 10 * tension);
  const oscillation = Math.cos(omega * t * 10 * tension);
  return 1 - envelope * oscillation;
};

// ============================================
// FORMATTING UTILITIES
// ============================================

/**
 * Format number with locale and options
 */
function formatNumber(
  value: number,
  decimals: number,
  useLocale: boolean,
  locale: string,
  prefix: string,
  suffix: string
): string {
  let formatted: string;

  if (useLocale) {
    formatted = value.toLocaleString(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  } else {
    formatted = value.toFixed(decimals);
    // Add thousand separators
    const parts = formatted.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    formatted = parts.join('.');
  }

  return `${prefix}${formatted}${suffix}`;
}

/**
 * Split formatted value into parts for animation
 */
export function splitNumberParts(
  formattedValue: string
): {
  integer: string;
  decimal: string;
  prefix: string;
  suffix: string;
} {
  // Extract prefix (non-numeric at start)
  const prefixMatch = formattedValue.match(/^[^\d]*/);
  const prefix = prefixMatch ? prefixMatch[0] : '';

  // Extract suffix (non-numeric at end)
  const suffixMatch = formattedValue.match(/[^\d]*$/);
  const suffix = suffixMatch ? suffixMatch[0] : '';

  // Get numeric part
  const numericPart = formattedValue.slice(prefix.length, formattedValue.length - suffix.length);

  // Split into integer and decimal
  const [integer, decimal = ''] = numericPart.split('.');

  return {
    integer: integer || '0',
    decimal: decimal ? `.${decimal}` : '',
    prefix,
    suffix,
  };
}

// ============================================
// MAIN HOOK
// ============================================

export function useAnimatedNumber(options: AnimatedNumberOptions): AnimatedNumberReturn {
  const {
    value: targetValue,
    duration = 1.5,
    delay = 0,
    ease = easeOutExpo,
    decimals = 2,
    startOnMount = true,
    onComplete,
    prefix = '',
    suffix = '',
    useLocale = true,
    locale = 'en-US',
  } = options;

  const [currentValue, setCurrentValue] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const delayTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Format the current value
  const displayValue = formatNumber(
    currentValue,
    decimals,
    useLocale,
    locale,
    prefix,
    suffix
  );

  /**
   * Animation frame handler
   */
  const animate = useCallback(
    (timestamp: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = timestamp;
      }

      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / (duration * 1000), 1);
      const easedProgress = ease(progress);

      const newValue = easedProgress * targetValue;
      setCurrentValue(newValue);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setCurrentValue(targetValue);
        setIsAnimating(false);
        onComplete?.();
      }
    },
    [targetValue, duration, ease, onComplete]
  );

  /**
   * Start the animation
   */
  const start = useCallback(() => {
    // Cancel any existing animation
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    if (delayTimeoutRef.current) {
      clearTimeout(delayTimeoutRef.current);
    }

    setCurrentValue(0);
    setIsAnimating(true);
    startTimeRef.current = null;

    if (delay > 0) {
      delayTimeoutRef.current = setTimeout(() => {
        animationRef.current = requestAnimationFrame(animate);
      }, delay * 1000);
    } else {
      animationRef.current = requestAnimationFrame(animate);
    }
  }, [animate, delay]);

  /**
   * Reset to initial state
   */
  const reset = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    if (delayTimeoutRef.current) {
      clearTimeout(delayTimeoutRef.current);
    }
    setCurrentValue(0);
    setIsAnimating(false);
    startTimeRef.current = null;
  }, []);

  /**
   * Stop the animation
   */
  const stop = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    if (delayTimeoutRef.current) {
      clearTimeout(delayTimeoutRef.current);
    }
    setIsAnimating(false);
  }, []);

  // Start animation on mount if enabled
  useEffect(() => {
    if (startOnMount) {
      start();
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (delayTimeoutRef.current) {
        clearTimeout(delayTimeoutRef.current);
      }
    };
  }, [startOnMount, start]);

  // Restart animation when target value changes
  useEffect(() => {
    if (startOnMount) {
      start();
    }
  }, [targetValue]);

  return {
    value: currentValue,
    displayValue,
    isAnimating,
    start,
    reset,
    stop,
  };
}

// ============================================
// ALTERNATE: SPRING-BASED ANIMATION
// ============================================

export interface SpringAnimationOptions {
  value: number;
  stiffness?: number;
  damping?: number;
  mass?: number;
  decimals?: number;
  startOnMount?: boolean;
  onComplete?: () => void;
  prefix?: string;
  suffix?: string;
}

export function useSpringNumber(options: SpringAnimationOptions): AnimatedNumberReturn {
  const {
    value: targetValue,
    stiffness = 100,
    damping = 15,
    mass = 1,
    decimals = 2,
    startOnMount = true,
    onComplete,
    prefix = '',
    suffix = '',
  } = options;

  const [currentValue, setCurrentValue] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const animationRef = useRef<number | null>(null);
  const velocityRef = useRef(0);
  const targetRef = useRef(targetValue);

  const displayValue = formatNumber(currentValue, decimals, true, 'en-US', prefix, suffix);

  const animate = useCallback(() => {
    const displacement = targetRef.current - currentValue;
    const springForce = displacement * stiffness;
    const dampingForce = velocityRef.current * damping;
    const acceleration = (springForce - dampingForce) / mass;

    velocityRef.current += acceleration * 0.016; // Approximate 60fps
    const newValue = currentValue + velocityRef.current * 0.016;

    // Check if settled
    if (Math.abs(displacement) < 0.001 && Math.abs(velocityRef.current) < 0.001) {
      setCurrentValue(targetRef.current);
      setIsAnimating(false);
      onComplete?.();
      return;
    }

    setCurrentValue(newValue);
    animationRef.current = requestAnimationFrame(animate);
  }, [currentValue, stiffness, damping, mass, onComplete]);

  const start = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    velocityRef.current = 0;
    setIsAnimating(true);
    animationRef.current = requestAnimationFrame(animate);
  }, [animate]);

  const reset = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    velocityRef.current = 0;
    setCurrentValue(0);
    setIsAnimating(false);
  }, []);

  const stop = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    setIsAnimating(false);
  }, []);

  useEffect(() => {
    targetRef.current = targetValue;
    if (startOnMount && !isAnimating) {
      start();
    }
  }, [targetValue, startOnMount, start, isAnimating]);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return {
    value: currentValue,
    displayValue,
    isAnimating,
    start,
    reset,
    stop,
  };
}

// ============================================
// EXPORTS
// ============================================

export default useAnimatedNumber;
