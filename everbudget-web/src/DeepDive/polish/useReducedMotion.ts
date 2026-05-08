/**
 * ============================================
 * USE REDUCED MOTION HOOK
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Detects user's preference for reduced motion.
 * Returns boolean indicating if animations should be disabled.
 * Updates automatically when preference changes.
 */

import { useState, useEffect, useCallback, useSyncExternalStore } from 'react';

// ============================================
// TYPES
// ============================================

export interface ReducedMotionOptions {
  /** Fallback value if query is not supported */
  fallback?: boolean;
  /** Whether to respect system preference or override */
  respectSystemPreference?: boolean;
}

// ============================================
// CONSTANTS
// ============================================

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

// ============================================
// UTILITY: Check if running in browser
// ============================================

const isBrowser = typeof window !== 'undefined';

// ============================================
// METHOD 1: useSyncExternalStore (React 18+)
// Preferred method for concurrent React
// ============================================

function subscribe(callback: () => void): () => void {
  if (!isBrowser) return () => {};
  
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  
  // Use addEventListener for modern browsers
  if (mediaQuery.addEventListener) {
    mediaQuery.addEventListener('change', callback);
    return () => mediaQuery.removeEventListener('change', callback);
  }
  
  // Fallback for older browsers
  mediaQuery.addListener(callback);
  return () => mediaQuery.removeListener(callback);
}

function getSnapshot(): boolean {
  if (!isBrowser) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getServerSnapshot(): boolean {
  return false; // Default to animations enabled on server
}

/**
 * Hook to detect prefers-reduced-motion using useSyncExternalStore
 * Best for React 18+ concurrent features
 * @returns boolean - true if user prefers reduced motion
 */
export function useReducedMotionSync(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

// ============================================
// METHOD 2: useState + useEffect
// Compatible with all React versions
// ============================================

/**
 * Hook to detect prefers-reduced-motion
 * Compatible with all React versions
 * @param options - Configuration options
 * @returns boolean - true if user prefers reduced motion
 */
export function useReducedMotion(options: ReducedMotionOptions = {}): boolean {
  const { fallback = false, respectSystemPreference = true } = options;
  
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(fallback);
  
  useEffect(() => {
    if (!isBrowser || !respectSystemPreference) {
      return;
    }
    
    const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    
    // Set initial value
    setPrefersReducedMotion(mediaQuery.matches);
    
    // Handler for preference changes
    const handleChange = (event: MediaQueryListEvent | MediaQueryList) => {
      setPrefersReducedMotion(event.matches);
    };
    
    // Use addEventListener for modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange as EventListener);
      return () => mediaQuery.removeEventListener('change', handleChange as EventListener);
    }
    
    // Fallback for older browsers (deprecated but still needed for Safari < 14)
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, [respectSystemPreference, fallback]);
  
  return prefersReducedMotion;
}

// ============================================
// METHOD 3: useReducedMotion with localStorage override
// Allows users to manually toggle animations
// ============================================

const STORAGE_KEY = 'everbudget-reduced-motion';

export interface ReducedMotionWithOverrideOptions extends ReducedMotionOptions {
  /** Enable localStorage override */
  enableOverride?: boolean;
}

/**
 * Hook to detect prefers-reduced-motion with localStorage override
 * Allows users to manually toggle animation preference
 * @param options - Configuration options
 * @returns {Object} - { prefersReducedMotion, setOverride, resetOverride }
 */
export function useReducedMotionWithOverride(
  options: ReducedMotionWithOverrideOptions = {}
): {
  prefersReducedMotion: boolean;
  setOverride: (value: boolean) => void;
  resetOverride: () => void;
  isOverridden: boolean;
} {
  const { fallback = false, respectSystemPreference = true, enableOverride = true } = options;
  
  const systemPreference = useReducedMotion({ fallback, respectSystemPreference });
  const [override, setOverrideState] = useState<boolean | null>(null);
  
  // Load override from localStorage on mount
  useEffect(() => {
    if (!isBrowser || !enableOverride) return;
    
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        setOverrideState(stored === 'true');
      }
    } catch {
      // Ignore localStorage errors (private mode, etc.)
    }
  }, [enableOverride]);
  
  // Save override to localStorage
  const setOverride = useCallback((value: boolean) => {
    if (!isBrowser || !enableOverride) return;
    
    setOverrideState(value);
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      // Ignore localStorage errors
    }
  }, [enableOverride]);
  
  // Reset to system preference
  const resetOverride = useCallback(() => {
    if (!isBrowser || !enableOverride) return;
    
    setOverrideState(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore localStorage errors
    }
  }, [enableOverride]);
  
  // Determine final value
  const prefersReducedMotion = override !== null ? override : systemPreference;
  const isOverridden = override !== null;
  
  return {
    prefersReducedMotion,
    setOverride,
    resetOverride,
    isOverridden,
  };
}

// ============================================
// UTILITY: Get animation props based on preference
// ============================================

export interface AnimationProps {
  /** Animation duration in seconds */
  duration?: number;
  /** Animation delay in seconds */
  delay?: number;
  /** Whether to use spring physics */
  spring?: boolean;
  /** Spring configuration */
  springConfig?: {
    stiffness?: number;
    damping?: number;
    mass?: number;
  };
}

/**
 * Get animation props that respect reduced motion preference
 * @param prefersReducedMotion - Whether reduced motion is preferred
 * @param props - Animation properties
 * @returns Animation props safe for the user's preference
 */
export function getSafeAnimationProps(
  prefersReducedMotion: boolean,
  props: AnimationProps = {}
): AnimationProps {
  if (prefersReducedMotion) {
    return {
      duration: 0,
      delay: 0,
      spring: false,
    };
  }
  
  return props;
}

// ============================================
// UTILITY: CSS transition helper
// ============================================

/**
 * Get CSS transition string that respects reduced motion
 * @param prefersReducedMotion - Whether reduced motion is preferred
 * @param properties - CSS properties to transition
 * @param duration - Transition duration
 * @param easing - Transition easing function
 * @returns CSS transition string
 */
export function getSafeTransition(
  prefersReducedMotion: boolean,
  properties: string[] = ['all'],
  duration: string = '0.3s',
  easing: string = 'ease'
): string {
  if (prefersReducedMotion) {
    return 'none';
  }
  
  return properties.map(prop => `${prop} ${duration} ${easing}`).join(', ');
}

// ============================================
// DEFAULT EXPORT
// ============================================

export default useReducedMotion;
