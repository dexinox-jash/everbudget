/**
 * ============================================
 * ACCESSIBILITY PROVIDER
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Centralized accessibility context providing:
 * - Reduced motion detection
 * - High contrast mode support
 * - Focus management
 * - Screen reader optimizations
 * - Keyboard navigation helpers
 * - ARIA live regions
 */

import React, { 
  createContext, 
  useContext, 
  useState, 
  useEffect, 
  useCallback, 
  useMemo,
  useRef,
} from 'react';
import { useReducedMotion, useReducedMotionWithOverride } from './useReducedMotion';
import { useAnnounce, AnnouncePriority } from './useAnnounce';

// ============================================
// TYPES
// ============================================

export interface AccessibilityContextValue {
  // Motion preferences
  /** Whether user prefers reduced motion */
  prefersReducedMotion: boolean;
  /** Set reduced motion override */
  setReducedMotionOverride: (value: boolean) => void;
  /** Reset reduced motion to system preference */
  resetReducedMotionOverride: () => void;
  /** Whether reduced motion is manually overridden */
  isReducedMotionOverridden: boolean;
  
  // High contrast
  /** Whether high contrast mode is active */
  prefersHighContrast: boolean;
  /** Toggle high contrast mode */
  toggleHighContrast: () => void;
  
  // Focus management
  /** Currently focused element ID */
  focusedElementId: string | null;
  /** Set focus to an element by ID */
  setFocus: (elementId: string) => void;
  /** Clear current focus */
  clearFocus: () => void;
  
  // Screen reader
  /** Announce message to screen readers */
  announce: (message: string, priority?: AnnouncePriority) => void;
  /** Announce politely */
  announcePolite: (message: string) => void;
  /** Announce assertively */
  announceAssertive: (message: string) => void;
  
  // Keyboard navigation
  /** Whether user is navigating with keyboard */
  isKeyboardNavigation: boolean;
  /** Enable keyboard navigation mode */
  enableKeyboardNavigation: () => void;
  /** Disable keyboard navigation mode */
  disableKeyboardNavigation: () => void;
  
  // Touch targets
  /** Minimum touch target size (44px iOS, 48px Android) */
  minTouchTargetSize: number;
  
  // Skip link
  /** Skip link target ID */
  skipLinkTargetId: string | null;
  /** Set skip link target */
  setSkipLinkTarget: (targetId: string) => void;
}

export interface AccessibilityProviderProps {
  /** Child components */
  children: React.ReactNode;
  /** Enable reduced motion override via localStorage */
  enableMotionOverride?: boolean;
  /** Default high contrast preference */
  defaultHighContrast?: boolean;
  /** Skip link target element ID */
  skipLinkTarget?: string;
  /** Announce page changes */
  announceNavigation?: boolean;
}

// ============================================
// CONTEXT
// ============================================

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

// ============================================
// HOOK: useAccessibility
// ============================================

export function useAccessibility(): AccessibilityContextValue {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return context;
}

// ============================================
// CONSTANTS
// ============================================

const HIGH_CONTRAST_QUERY = '(prefers-contrast: high)';
const TOUCH_TARGET_SIZE = 44; // iOS minimum, Android uses 48
const STORAGE_KEY_HIGH_CONTRAST = 'everbudget-high-contrast';

// ============================================
// UTILITY: Detect touch device
// ============================================

function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

// ============================================
// COMPONENT: SkipLink
// ============================================

interface SkipLinkProps {
  /** Target element ID to skip to */
  targetId: string;
  /** Link text */
  text?: string;
  /** Additional CSS class */
  className?: string;
}

export const SkipLink: React.FC<SkipLinkProps> = ({
  targetId,
  text = 'Skip to main content',
  className = '',
}) => {
  const handleClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const target = document.getElementById(targetId);
    if (target) {
      target.focus();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, [targetId]);
  
  return (
    <a
      href={`#${targetId}`}
      onClick={handleClick}
      className={`skip-link ${className}`}
      style={{
        position: 'absolute',
        top: '-100%',
        left: '50%',
        transform: 'translateX(-50%)',
        padding: '12px 24px',
        background: '#00F5FF',
        color: '#020202',
        fontWeight: 600,
        borderRadius: '0 0 12px 12px',
        zIndex: 9999,
        transition: 'top 0.2s',
        textDecoration: 'none',
      }}
      onFocus={(e) => {
        e.currentTarget.style.top = '0';
      }}
      onBlur={(e) => {
        e.currentTarget.style.top = '-100%';
      }}
    >
      {text}
    </a>
  );
};

// ============================================
// COMPONENT: FocusIndicator
// ============================================

export const FocusIndicator: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const rafRef = useRef<number | null>(null);
  
  useEffect(() => {
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target && target !== document.body) {
        const rect = target.getBoundingClientRect();
        
        if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
        }
        
        rafRef.current = requestAnimationFrame(() => {
          setPosition({
            x: rect.left + window.scrollX,
            y: rect.top + window.scrollY,
            width: rect.width,
            height: rect.height,
          });
          setIsVisible(true);
        });
      }
    };
    
    const handleFocusOut = () => {
      setIsVisible(false);
    };
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
      }
    };
    
    const handleMouseDown = () => {
      document.body.classList.remove('keyboard-navigation');
    };
    
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);
    
    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
      
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);
  
  if (!isVisible) return null;
  
  return (
    <div
      className="focus-indicator"
      style={{
        position: 'absolute',
        left: position.x - 4,
        top: position.y - 4,
        width: position.width + 8,
        height: position.height + 8,
        border: '2px solid #00F5FF',
        borderRadius: '8px',
        pointerEvents: 'none',
        zIndex: 9998,
        transition: 'all 0.15s ease-out',
        boxShadow: '0 0 0 4px rgba(0, 245, 255, 0.2)',
      }}
      aria-hidden="true"
    />
  );
};

// ============================================
// COMPONENT: AccessibilityProvider
// ============================================

export const AccessibilityProvider: React.FC<AccessibilityProviderProps> = ({
  children,
  enableMotionOverride = true,
  defaultHighContrast = false,
  skipLinkTarget = 'main-content',
  announceNavigation = true,
}) => {
  // Reduced motion
  const {
    prefersReducedMotion,
    setOverride: setReducedMotionOverride,
    resetOverride: resetReducedMotionOverride,
    isOverridden: isReducedMotionOverridden,
  } = useReducedMotionWithOverride({ enableOverride: enableMotionOverride });
  
  // High contrast mode
  const [prefersHighContrast, setPrefersHighContrast] = useState(defaultHighContrast);
  const [highContrastOverride, setHighContrastOverride] = useState<boolean | null>(null);
  
  // Detect system high contrast preference
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const mediaQuery = window.matchMedia(HIGH_CONTRAST_QUERY);
    setPrefersHighContrast(mediaQuery.matches);
    
    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersHighContrast(e.matches);
    };
    
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    
    return () => {};
  }, []);
  
  // Load high contrast override from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    try {
      const stored = localStorage.getItem(STORAGE_KEY_HIGH_CONTRAST);
      if (stored !== null) {
        setHighContrastOverride(stored === 'true');
      }
    } catch {
      // Ignore localStorage errors
    }
  }, []);
  
  // Toggle high contrast
  const toggleHighContrast = useCallback(() => {
    const newValue = !(highContrastOverride ?? prefersHighContrast);
    setHighContrastOverride(newValue);
    
    try {
      localStorage.setItem(STORAGE_KEY_HIGH_CONTRAST, String(newValue));
    } catch {
      // Ignore localStorage errors
    }
    
    // Apply high contrast class to body
    if (newValue) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
  }, [highContrastOverride, prefersHighContrast]);
  
  // Apply high contrast on mount
  useEffect(() => {
    const isHighContrast = highContrastOverride ?? prefersHighContrast;
    if (isHighContrast) {
      document.body.classList.add('high-contrast');
    }
    return () => {
      document.body.classList.remove('high-contrast');
    };
  }, [highContrastOverride, prefersHighContrast]);
  
  // Focus management
  const [focusedElementId, setFocusedElementId] = useState<string | null>(null);
  
  const setFocus = useCallback((elementId: string) => {
    const element = document.getElementById(elementId);
    if (element) {
      element.focus();
      setFocusedElementId(elementId);
    }
  }, []);
  
  const clearFocus = useCallback(() => {
    setFocusedElementId(null);
  }, []);
  
  // Screen reader announcements
  const { announce, announcePolite, announceAssertive } = useAnnounce();
  
  // Keyboard navigation detection
  const [isKeyboardNavigation, setIsKeyboardNavigation] = useState(false);
  
  const enableKeyboardNavigation = useCallback(() => {
    setIsKeyboardNavigation(true);
    document.body.classList.add('keyboard-navigation');
  }, []);
  
  const disableKeyboardNavigation = useCallback(() => {
    setIsKeyboardNavigation(false);
    document.body.classList.remove('keyboard-navigation');
  }, []);
  
  // Detect keyboard vs mouse navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        enableKeyboardNavigation();
      }
    };
    
    const handleMouseDown = () => {
      disableKeyboardNavigation();
    };
    
    const handleTouchStart = () => {
      disableKeyboardNavigation();
    };
    
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('touchstart', handleTouchStart);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('touchstart', handleTouchStart);
    };
  }, [enableKeyboardNavigation, disableKeyboardNavigation]);
  
  // Skip link
  const [skipLinkTargetId, setSkipLinkTargetId] = useState<string | null>(skipLinkTarget);
  
  const setSkipLinkTarget = useCallback((targetId: string) => {
    setSkipLinkTargetId(targetId);
  }, []);
  
  // Context value
  const contextValue = useMemo<AccessibilityContextValue>(() => ({
    // Motion
    prefersReducedMotion,
    setReducedMotionOverride,
    resetReducedMotionOverride,
    isReducedMotionOverridden,
    
    // High contrast
    prefersHighContrast: highContrastOverride ?? prefersHighContrast,
    toggleHighContrast,
    
    // Focus
    focusedElementId,
    setFocus,
    clearFocus,
    
    // Screen reader
    announce,
    announcePolite,
    announceAssertive,
    
    // Keyboard
    isKeyboardNavigation,
    enableKeyboardNavigation,
    disableKeyboardNavigation,
    
    // Touch targets
    minTouchTargetSize: TOUCH_TARGET_SIZE,
    
    // Skip link
    skipLinkTargetId,
    setSkipLinkTarget,
  }), [
    prefersReducedMotion,
    setReducedMotionOverride,
    resetReducedMotionOverride,
    isReducedMotionOverridden,
    highContrastOverride,
    prefersHighContrast,
    toggleHighContrast,
    focusedElementId,
    setFocus,
    clearFocus,
    announce,
    announcePolite,
    announceAssertive,
    isKeyboardNavigation,
    enableKeyboardNavigation,
    disableKeyboardNavigation,
    skipLinkTargetId,
    setSkipLinkTarget,
  ]);
  
  return (
    <AccessibilityContext.Provider value={contextValue}>
      {/* Skip link for keyboard users */}
      {skipLinkTargetId && <SkipLink targetId={skipLinkTargetId} />}
      
      {/* Focus indicator */}
      <FocusIndicator />
      
      {/* Screen reader live regions */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          borderWidth: 0,
        }}
      />
      <div
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        className="sr-only"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          borderWidth: 0,
        }}
      />
      
      {children}
    </AccessibilityContext.Provider>
  );
};

// ============================================
// UTILITY: withAccessibility HOC
// ============================================

export function withAccessibility<P extends object>(
  Component: React.ComponentType<P>
): React.FC<P> {
  return function WithAccessibilityComponent(props: P) {
    return (
      <AccessibilityProvider>
        <Component {...props} />
      </AccessibilityProvider>
    );
  };
}

// ============================================
// EXPORTS
// ============================================

export default AccessibilityProvider;
