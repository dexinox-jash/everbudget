/**
 * ============================================
 * SAFE AREA PROVIDER
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Handles mobile safe areas including iOS notch,
 * home indicator, and Android navigation bar.
 * Provides CSS variables and context for safe area insets.
 */

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';

// ============================================
// TYPES
// ============================================

export interface SafeAreaInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface PlatformInfo {
  isIOS: boolean;
  isAndroid: boolean;
  isSafari: boolean;
  isChrome: boolean;
  isPWA: boolean;
  isStandalone: boolean;
}

interface SafeAreaContextValue {
  insets: SafeAreaInsets;
  platform: PlatformInfo;
  keyboardHeight: number;
  isKeyboardOpen: boolean;
}

// ============================================
// CONTEXT
// ============================================

const SafeAreaContext = createContext<SafeAreaContextValue | null>(null);

// ============================================
// HOOK: useSafeArea
// ============================================

export function useSafeArea(): SafeAreaContextValue {
  const context = useContext(SafeAreaContext);
  if (!context) {
    throw new Error('useSafeArea must be used within SafeAreaProvider');
  }
  return context;
}

// ============================================
// PLATFORM DETECTION
// ============================================

function detectPlatform(): PlatformInfo {
  if (typeof navigator === 'undefined') {
    return {
      isIOS: false,
      isAndroid: false,
      isSafari: false,
      isChrome: false,
      isPWA: false,
      isStandalone: false,
    };
  }

  const userAgent = navigator.userAgent.toLowerCase();
  const vendor = navigator.vendor?.toLowerCase() || '';
  
  // iOS detection
  const isIOS = /iphone|ipad|ipod/.test(userAgent);
  
  // Android detection
  const isAndroid = /android/.test(userAgent);
  
  // Safari detection (not Chrome on iOS)
  const isSafari = /safari/.test(userAgent) && 
                   /apple computer/.test(vendor) && 
                   !/crios|fxios/.test(userAgent);
  
  // Chrome detection
  const isChrome = /chrome/.test(userAgent) && !/edge|edg/.test(userAgent);
  
  // PWA detection
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
                       (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  
  // PWA can be detected via manifest or service worker
  const isPWA = isStandalone;

  return {
    isIOS,
    isAndroid,
    isSafari,
    isChrome,
    isPWA,
    isStandalone,
  };
}

// ============================================
// CSS VARIABLE INJECTION
// ============================================

const safeAreaStyles = `
  :root {
    --sat: env(safe-area-inset-top, 0px);
    --sar: env(safe-area-inset-right, 0px);
    --sab: env(safe-area-inset-bottom, 0px);
    --sal: env(safe-area-inset-left, 0px);
    
    /* Computed values (will be updated by JS) */
    --safe-top: 0px;
    --safe-right: 0px;
    --safe-bottom: 0px;
    --safe-left: 0px;
  }

  /* iOS-specific adjustments */
  @supports (-webkit-touch-callout: none) {
    :root {
      /* iOS devices need extra bottom padding for home indicator */
      --ios-home-indicator: 34px;
    }
  }

  /* Android-specific adjustments */
  @supports not (-webkit-touch-callout: none) {
    :root {
      --android-nav-bar: 48px;
    }
  }
`;

// ============================================
// COMPONENT: SafeAreaProvider
// ============================================

interface SafeAreaProviderProps {
  children: React.ReactNode;
  /** Minimum bottom padding (useful for custom nav bars) */
  minBottomPadding?: number;
  /** Enable keyboard detection */
  detectKeyboard?: boolean;
}

export function SafeAreaProvider({
  children,
  minBottomPadding = 0,
  detectKeyboard = true,
}: SafeAreaProviderProps) {
  const [insets, setInsets] = useState<SafeAreaInsets>({
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  });
  
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  
  const platform = useMemo(() => detectPlatform(), []);

  // Update CSS variables and insets
  useEffect(() => {
    const updateInsets = () => {
      // Get CSS environment variables
      const computedStyle = getComputedStyle(document.documentElement);
      
      // Parse env() values (they come as px strings)
      const parseInset = (value: string): number => {
        if (!value || value === '0px') return 0;
        return parseInt(value.replace('px', ''), 10) || 0;
      };

      const envTop = parseInset(computedStyle.getPropertyValue('--sat'));
      const envRight = parseInset(computedStyle.getPropertyValue('--sar'));
      const envBottom = parseInset(computedStyle.getPropertyValue('--sab'));
      const envLeft = parseInset(computedStyle.getPropertyValue('--sal'));

      // Apply platform-specific adjustments
      let adjustedBottom = Math.max(envBottom, minBottomPadding);
      
      // iOS home indicator compensation when in standalone mode
      if (platform.isIOS && platform.isStandalone && envBottom === 0) {
        adjustedBottom = Math.max(adjustedBottom, 34);
      }

      // Android navigation bar compensation
      if (platform.isAndroid && envBottom === 0) {
        adjustedBottom = Math.max(adjustedBottom, 48);
      }

      const newInsets = {
        top: envTop,
        right: envRight,
        bottom: adjustedBottom,
        left: envLeft,
      };

      setInsets(newInsets);

      // Update CSS custom properties
      document.documentElement.style.setProperty('--safe-top', `${newInsets.top}px`);
      document.documentElement.style.setProperty('--safe-right', `${newInsets.right}px`);
      document.documentElement.style.setProperty('--safe-bottom', `${newInsets.bottom}px`);
      document.documentElement.style.setProperty('--safe-left', `${newInsets.left}px`);
    };

    // Initial update
    updateInsets();

    // Update on resize (orientation change, etc.)
    window.addEventListener('resize', updateInsets, { passive: true });
    
    // iOS-specific: handle orientation change
    window.addEventListener('orientationchange', () => {
      setTimeout(updateInsets, 100); // Delay for iOS to update env()
    }, { passive: true });

    return () => {
      window.removeEventListener('resize', updateInsets);
      window.removeEventListener('orientationchange', updateInsets);
    };
  }, [minBottomPadding, platform.isIOS, platform.isAndroid, platform.isStandalone]);

  // Keyboard detection
  useEffect(() => {
    if (!detectKeyboard || typeof window === 'undefined') return;

    const handleResize = () => {
      // Detect keyboard by comparing window height to screen height
      const windowHeight = window.innerHeight;
      const screenHeight = window.screen.height;
      const threshold = screenHeight * 0.25; // Keyboard typically takes 25%+ of screen
      
      const isOpen = screenHeight - windowHeight > threshold;
      const height = isOpen ? screenHeight - windowHeight : 0;
      
      setIsKeyboardOpen(isOpen);
      setKeyboardHeight(height);
      
      // Update CSS variable for keyboard
      document.documentElement.style.setProperty('--keyboard-height', `${height}px`);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    
    // Also listen for visual viewport changes (more reliable on modern browsers)
    if ('visualViewport' in window) {
      const vv = window.visualViewport;
      const handleViewport = () => {
        const heightDiff = window.innerHeight - (vv?.height || window.innerHeight);
        const isOpen = heightDiff > 150; // Threshold for keyboard
        setIsKeyboardOpen(isOpen);
        setKeyboardHeight(isOpen ? heightDiff : 0);
        document.documentElement.style.setProperty('--keyboard-height', `${isOpen ? heightDiff : 0}px`);
      };
      vv?.addEventListener('resize', handleViewport);
      return () => {
        window.removeEventListener('resize', handleResize);
        vv?.removeEventListener('resize', handleViewport);
      };
    }

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [detectKeyboard]);

  const value = useMemo(
    () => ({
      insets,
      platform,
      keyboardHeight,
      isKeyboardOpen,
    }),
    [insets, platform, keyboardHeight, isKeyboardOpen]
  );

  return (
    <SafeAreaContext.Provider value={value}>
      <style>{safeAreaStyles}</style>
      {children}
    </SafeAreaContext.Provider>
  );
}

// ============================================
// COMPONENT: SafeArea
// ============================================

interface SafeAreaProps {
  children: React.ReactNode;
  /** Apply safe area to top */
  top?: boolean;
  /** Apply safe area to right */
  right?: boolean;
  /** Apply safe area to bottom */
  bottom?: boolean;
  /** Apply safe area to left */
  left?: boolean;
  /** Additional CSS class */
  className?: string;
  /** Additional inline styles */
  style?: React.CSSProperties;
  /** Element to render as */
  as?: keyof JSX.IntrinsicElements;
}

export function SafeArea({
  children,
  top = false,
  right = false,
  bottom = false,
  left = false,
  className = '',
  style = {},
  as: Component = 'div',
}: SafeAreaProps) {
  const safeAreaStyle: React.CSSProperties = {
    paddingTop: top ? 'var(--safe-top)' : undefined,
    paddingRight: right ? 'var(--safe-right)' : undefined,
    paddingBottom: bottom ? 'var(--safe-bottom)' : undefined,
    paddingLeft: left ? 'var(--safe-left)' : undefined,
    ...style,
  };

  return React.createElement(
    Component,
    { className, style: safeAreaStyle },
    children
  );
}

// ============================================
// COMPONENT: SafeAreaView
// ============================================

interface SafeAreaViewProps {
  children: React.ReactNode;
  /** Apply safe area to all edges */
  edges?: ('top' | 'right' | 'bottom' | 'left')[];
  /** Minimum bottom padding */
  minBottom?: number;
  /** Additional CSS class */
  className?: string;
  /** Additional inline styles */
  style?: React.CSSProperties;
}

export function SafeAreaView({
  children,
  edges = ['top', 'right', 'bottom', 'left'],
  minBottom = 0,
  className = '',
  style = {},
}: SafeAreaViewProps) {
  const { insets } = useSafeArea();

  const safeAreaStyle: React.CSSProperties = useMemo(() => {
    const padding: React.CSSProperties = {};
    
    if (edges.includes('top')) {
      padding.paddingTop = insets.top;
    }
    if (edges.includes('right')) {
      padding.paddingRight = insets.right;
    }
    if (edges.includes('bottom')) {
      padding.paddingBottom = Math.max(insets.bottom, minBottom);
    }
    if (edges.includes('left')) {
      padding.paddingLeft = insets.left;
    }

    return {
      ...padding,
      ...style,
    };
  }, [edges, insets, minBottom, style]);

  return (
    <div className={className} style={safeAreaStyle}>
      {children}
    </div>
  );
}

// ============================================
// UTILITY COMPONENTS
// ============================================

/** Spacer that accounts for top safe area */
export function SafeTop({ height = 0 }: { height?: number }) {
  const { insets } = useSafeArea();
  return (
    <div 
      style={{ 
        height: Math.max(insets.top, height),
        flexShrink: 0,
      }} 
    />
  );
}

/** Spacer that accounts for bottom safe area */
export function SafeBottom({ height = 0 }: { height?: number }) {
  const { insets } = useSafeArea();
  return (
    <div 
      style={{ 
        height: Math.max(insets.bottom, height),
        flexShrink: 0,
      }} 
    />
  );
}

/** Container with safe area insets as padding */
export function SafePadding({
  children,
  className = '',
  style = {},
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={className}
      style={{
        paddingTop: 'var(--safe-top)',
        paddingRight: 'var(--safe-right)',
        paddingBottom: 'var(--safe-bottom)',
        paddingLeft: 'var(--safe-left)',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ============================================
// EXPORTS
// ============================================

export default SafeAreaProvider;
