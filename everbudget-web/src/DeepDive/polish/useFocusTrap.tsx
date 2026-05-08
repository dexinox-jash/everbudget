/**
 * ============================================
 * USE FOCUS TRAP HOOK
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Traps focus within a modal/dialog for accessibility.
 * - Tab navigation cycles within modal
 * - Returns focus on close
 * - Handles Shift+Tab correctly
 * - Works with dynamic content
 */

import { useEffect, useRef, useCallback, useState } from 'react';

// ============================================
// TYPES
// ============================================

export interface FocusTrapOptions {
  /** Whether the trap is active */
  isOpen: boolean;
  /** Element to return focus to on close */
  returnFocusTo?: HTMLElement | null;
  /** Whether to focus first focusable element on open */
  autoFocus?: boolean;
  /** Delay before focusing (ms) - useful for animations */
  focusDelay?: number;
  /** Callback when focus leaves the trap */
  onFocusLeave?: () => void;
  /** Elements to exclude from focus trap */
  excludeElements?: string[];
}

export interface FocusTrapReturn {
  /** Ref to attach to the container element */
  containerRef: React.RefObject<HTMLElement>;
  /** Manually activate the trap */
  activate: () => void;
  /** Manually deactivate the trap */
  deactivate: () => void;
  /** Whether trap is currently active */
  isActive: boolean;
}

// ============================================
// CONSTANTS
// ============================================

const FOCUSABLE_SELECTORS = [
  'button:not([disabled]):not([tabindex="-1"])',
  'a[href]:not([tabindex="-1"])',
  'input:not([disabled]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"]):not([disabled])',
  '[contenteditable]:not([tabindex="-1"])',
  'audio[controls]:not([tabindex="-1"])',
  'video[controls]:not([tabindex="-1"])',
  'details summary:not([tabindex="-1"])',
].join(', ');

const TAB_KEY = 'Tab';
const ESCAPE_KEY = 'Escape';

// ============================================
// UTILITY: Get focusable elements
// ============================================

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const elements = Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS)
  );
  
  // Filter out hidden elements
  return elements.filter(el => {
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden';
  });
}

// ============================================
// UTILITY: Save and restore focus
// ============================================

let lastFocusedElement: HTMLElement | null = null;

function saveFocus(): void {
  lastFocusedElement = document.activeElement as HTMLElement;
}

function restoreFocus(element?: HTMLElement | null): void {
  const target = element || lastFocusedElement;
  if (target && target.focus) {
    target.focus();
  }
}

// ============================================
// HOOK: useFocusTrap
// ============================================

export function useFocusTrap(options: FocusTrapOptions): FocusTrapReturn {
  const {
    isOpen,
    returnFocusTo,
    autoFocus = true,
    focusDelay = 0,
    onFocusLeave,
    excludeElements = [],
  } = options;
  
  const containerRef = useRef<HTMLElement>(null);
  const [isActive, setIsActive] = useState(false);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);
  
  // Store the previously focused element when opening
  useEffect(() => {
    if (isOpen) {
      previouslyFocusedElementRef.current = returnFocusTo || (document.activeElement as HTMLElement);
    }
  }, [isOpen, returnFocusTo]);
  
  // Activate focus trap
  const activate = useCallback(() => {
    if (!containerRef.current) return;
    
    setIsActive(true);
    
    // Focus first element after delay
    if (autoFocus) {
      setTimeout(() => {
        const focusableElements = getFocusableElements(containerRef.current!);
        if (focusableElements.length > 0) {
          focusableElements[0].focus();
        }
      }, focusDelay);
    }
  }, [autoFocus, focusDelay]);
  
  // Deactivate focus trap
  const deactivate = useCallback(() => {
    setIsActive(false);
    
    // Return focus to previous element
    if (previouslyFocusedElementRef.current) {
      previouslyFocusedElementRef.current.focus();
    }
  }, []);
  
  // Handle activation/deactivation based on isOpen
  useEffect(() => {
    if (isOpen) {
      activate();
    } else {
      deactivate();
    }
  }, [isOpen, activate, deactivate]);
  
  // Handle tab key navigation
  useEffect(() => {
    if (!isActive || !containerRef.current) return;
    
    const container = containerRef.current;
    
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== TAB_KEY) return;
      
      const focusableElements = getFocusableElements(container);
      
      if (focusableElements.length === 0) {
        event.preventDefault();
        return;
      }
      
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;
      
      // Check if focus is outside the container
      if (!container.contains(activeElement)) {
        event.preventDefault();
        firstElement.focus();
        return;
      }
      
      // Handle Shift+Tab (backward)
      if (event.shiftKey) {
        if (activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        }
      } else {
        // Handle Tab (forward)
        if (activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };
    
    // Handle focus leaving the container
    const handleFocusOut = (event: FocusEvent) => {
      const relatedTarget = event.relatedTarget as HTMLElement;
      
      if (!container.contains(relatedTarget)) {
        onFocusLeave?.();
        
        // Refocus inside container
        const focusableElements = getFocusableElements(container);
        if (focusableElements.length > 0) {
          focusableElements[0].focus();
        }
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    container.addEventListener('focusout', handleFocusOut);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      container.removeEventListener('focusout', handleFocusOut);
    };
  }, [isActive, onFocusLeave]);
  
  return {
    containerRef,
    activate,
    deactivate,
    isActive,
  };
}

// ============================================
// HOOK: useFocusLock (simpler alternative)
// ============================================

export interface FocusLockOptions {
  /** Whether focus lock is enabled */
  enabled: boolean;
  /** Ref to the container element */
  containerRef: React.RefObject<HTMLElement>;
}

/**
 * Simpler focus lock that just keeps focus within container
 * Doesn't handle return focus - use useFocusTrap for full functionality
 */
export function useFocusLock(options: FocusLockOptions): void {
  const { enabled, containerRef } = options;
  
  useEffect(() => {
    if (!enabled || !containerRef.current) return;
    
    const container = containerRef.current;
    
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== TAB_KEY) return;
      
      const focusableElements = getFocusableElements(container);
      if (focusableElements.length === 0) return;
      
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;
      
      if (event.shiftKey && activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [enabled, containerRef]);
}

// ============================================
// COMPONENT: FocusTrap (wrapper component)
// ============================================

interface FocusTrapComponentProps {
  /** Child elements */
  children: React.ReactNode;
  /** Whether the trap is active */
  isOpen: boolean;
  /** Element to return focus to */
  returnFocusTo?: HTMLElement | null;
  /** Auto-focus first element */
  autoFocus?: boolean;
  /** Additional CSS class */
  className?: string;
  /** Callback when escape is pressed */
  onEscape?: () => void;
  /** HTML element to render as */
  as?: keyof JSX.IntrinsicElements;
}

export const FocusTrap: React.FC<FocusTrapComponentProps> = ({
  children,
  isOpen,
  returnFocusTo,
  autoFocus = true,
  className = '',
  onEscape,
  as: Component = 'div',
}) => {
  const { containerRef } = useFocusTrap({
    isOpen,
    returnFocusTo,
    autoFocus,
  });
  
  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;
    
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === ESCAPE_KEY && onEscape) {
        onEscape();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onEscape]);
  
  return (
    <Component
      ref={containerRef as React.RefObject<HTMLDivElement>}
      className={`focus-trap ${className}`}
      role="dialog"
      aria-modal="true"
    >
      {children}
    </Component>
  );
};

// ============================================
// UTILITY: Focus management helpers
// ============================================

/**
 * Focus the first focusable element in a container
 */
export function focusFirst(container: HTMLElement): void {
  const focusableElements = getFocusableElements(container);
  if (focusableElements.length > 0) {
    focusableElements[0].focus();
  }
}

/**
 * Focus the last focusable element in a container
 */
export function focusLast(container: HTMLElement): void {
  const focusableElements = getFocusableElements(container);
  if (focusableElements.length > 0) {
    focusableElements[focusableElements.length - 1].focus();
  }
}

/**
 * Check if an element is focusable
 */
export function isFocusable(element: HTMLElement): boolean {
  const focusableElements = getFocusableElements(element.parentElement || document.body);
  return focusableElements.includes(element);
}

/**
 * Get the next focusable element
 */
export function getNextFocusable(
  container: HTMLElement,
  currentElement?: HTMLElement
): HTMLElement | null {
  const focusableElements = getFocusableElements(container);
  
  if (!currentElement) {
    return focusableElements[0] || null;
  }
  
  const currentIndex = focusableElements.indexOf(currentElement);
  if (currentIndex === -1 || currentIndex === focusableElements.length - 1) {
    return focusableElements[0] || null;
  }
  
  return focusableElements[currentIndex + 1];
}

/**
 * Get the previous focusable element
 */
export function getPreviousFocusable(
  container: HTMLElement,
  currentElement?: HTMLElement
): HTMLElement | null {
  const focusableElements = getFocusableElements(container);
  
  if (!currentElement) {
    return focusableElements[focusableElements.length - 1] || null;
  }
  
  const currentIndex = focusableElements.indexOf(currentElement);
  if (currentIndex <= 0) {
    return focusableElements[focusableElements.length - 1] || null;
  }
  
  return focusableElements[currentIndex - 1];
}

// ============================================
// EXPORTS
// ============================================

export default useFocusTrap;
