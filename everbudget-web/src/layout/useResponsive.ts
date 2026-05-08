/**
 * ============================================
 * RESPONSIVE BREAKPOINT HOOKS
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Custom hooks for responsive design with
 * mobile-first breakpoint detection.
 */

import { useState, useEffect, useCallback, useMemo } from 'react';

// ============================================
// BREAKPOINT CONFIGURATION
// ============================================

export const breakpoints = {
  base: 0,      // Mobile (iPhone SE and up)
  sm: 640,      // Large phones
  md: 768,      // Tablets
  lg: 1024,     // Small laptops
  xl: 1440,     // Desktops
} as const;

export type Breakpoint = keyof typeof breakpoints;

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Get current breakpoint from window width
 */
export function getBreakpoint(width: number): Breakpoint {
  if (width >= breakpoints.xl) return 'xl';
  if (width >= breakpoints.lg) return 'lg';
  if (width >= breakpoints.md) return 'md';
  if (width >= breakpoints.sm) return 'sm';
  return 'base';
}

/**
 * Check if current width matches or exceeds breakpoint
 */
export function isAtLeast(breakpoint: Breakpoint, width: number): boolean {
  return width >= breakpoints[breakpoint];
}

/**
 * Check if current width is less than breakpoint
 */
export function isLessThan(breakpoint: Breakpoint, width: number): boolean {
  return width < breakpoints[breakpoint];
}

// ============================================
// HOOK: useWindowSize
// ============================================

interface WindowSize {
  width: number;
  height: number;
}

export function useWindowSize(): WindowSize {
  const [size, setSize] = useState<WindowSize>({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleResize = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    // Set initial size
    handleResize();

    // Use ResizeObserver for better performance
    let resizeObserver: ResizeObserver | null = null;
    
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry) {
          setSize({
            width: entry.contentRect.width,
            height: entry.contentRect.height,
          });
        }
      });
      resizeObserver.observe(document.documentElement);
    } else {
      // Fallback to resize event
      window.addEventListener('resize', handleResize, { passive: true });
    }

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener('resize', handleResize);
      }
    };
  }, []);

  return size;
}

// ============================================
// HOOK: useBreakpoint
// ============================================

interface UseBreakpointReturn {
  /** Current breakpoint name */
  breakpoint: Breakpoint;
  /** Current window width */
  width: number;
  /** Current window height */
  height: number;
  /** Check if current breakpoint is at least the specified one */
  isAtLeast: (bp: Breakpoint) => boolean;
  /** Check if current breakpoint is less than the specified one */
  isLessThan: (bp: Breakpoint) => boolean;
  /** Check if current breakpoint matches exactly */
  is: (bp: Breakpoint) => boolean;
}

export function useBreakpoint(): UseBreakpointReturn {
  const { width, height } = useWindowSize();
  const breakpoint = useMemo(() => getBreakpoint(width), [width]);

  const isAtLeastCallback = useCallback(
    (bp: Breakpoint) => width >= breakpoints[bp],
    [width]
  );

  const isLessThanCallback = useCallback(
    (bp: Breakpoint) => width < breakpoints[bp],
    [width]
  );

  const isCallback = useCallback(
    (bp: Breakpoint) => breakpoint === bp,
    [breakpoint]
  );

  return {
    breakpoint,
    width,
    height,
    isAtLeast: isAtLeastCallback,
    isLessThan: isLessThanCallback,
    is: isCallback,
  };
}

// ============================================
// HOOK: useIsMobile
// ============================================

export function useIsMobile(): boolean {
  const { width } = useWindowSize();
  return width < breakpoints.md;
}

// ============================================
// HOOK: useIsTablet
// ============================================

export function useIsTablet(): boolean {
  const { width } = useWindowSize();
  return width >= breakpoints.md && width < breakpoints.lg;
}

// ============================================
// HOOK: useIsDesktop
// ============================================

export function useIsDesktop(): boolean {
  const { width } = useWindowSize();
  return width >= breakpoints.lg;
}

// ============================================
// HOOK: useMediaQuery
// ============================================

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const media = window.matchMedia(query);
    
    const updateMatch = () => setMatches(media.matches);
    updateMatch();

    // Use addEventListener with fallback
    if (media.addEventListener) {
      media.addEventListener('change', updateMatch);
    } else {
      // Legacy support
      media.addListener(updateMatch);
    }

    return () => {
      if (media.removeEventListener) {
        media.removeEventListener('change', updateMatch);
      } else {
        media.removeListener(updateMatch);
      }
    };
  }, [query]);

  return matches;
}

// ============================================
// HOOK: useOrientation
// ============================================

type Orientation = 'portrait' | 'landscape';

export function useOrientation(): Orientation {
  const { width, height } = useWindowSize();
  return width > height ? 'landscape' : 'portrait';
}

// ============================================
// HOOK: useReducedMotion
// ============================================

export function useReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

// ============================================
// HOOK: useHover
// ============================================

export function useHover(): boolean {
  return useMediaQuery('(hover: hover)');
}

// ============================================
// HOOK: usePointerType
// ============================================

export type PointerType = 'coarse' | 'fine' | 'none';

export function usePointerType(): PointerType {
  const coarse = useMediaQuery('(pointer: coarse)');
  const fine = useMediaQuery('(pointer: fine)');
  
  if (coarse) return 'coarse';
  if (fine) return 'fine';
  return 'none';
}

// ============================================
// HOOK: useTouchDevice
// ============================================

export function useTouchDevice(): boolean {
  return useMediaQuery('(pointer: coarse)');
}

// ============================================
// DEFAULT EXPORT
// ============================================

export default {
  useBreakpoint,
  useIsMobile,
  useIsTablet,
  useIsDesktop,
  useWindowSize,
  useMediaQuery,
  useOrientation,
  useReducedMotion,
  useHover,
  usePointerType,
  useTouchDevice,
  breakpoints,
  getBreakpoint,
};
