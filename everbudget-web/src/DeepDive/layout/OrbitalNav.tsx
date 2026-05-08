/**
 * ============================================
 * ORBITAL NAV - FLOATING BOTTOM DOCK
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * A premium floating bottom navigation with:
 * - Glass pill styling
 * - Spring animations on tab switch
 * - Haptic feedback
 * - Touch-friendly 48px targets
 */

import React, { useCallback, useMemo } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { useReducedMotion, useTouchDevice } from './useResponsive';
import { colors, glass, shadows } from '../design-system/tokens';

// ============================================
// TYPES
// ============================================

export type NavItemId = 'home' | 'flow' | 'garden' | 'insights' | 'profile';

export interface NavItem {
  /** Unique identifier */
  id: NavItemId;
  /** Display label */
  label: string;
  /** Icon component or SVG */
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  /** Optional badge count */
  badge?: number;
  /** Disabled state */
  disabled?: boolean;
}

export interface OrbitalNavProps {
  /** Currently active tab ID */
  activeTab: NavItemId;
  /** Callback when tab changes */
  onTabChange: (tabId: NavItemId) => void;
  /** Navigation items */
  items?: NavItem[];
  /** Enable haptic feedback */
  hapticFeedback?: boolean;
  /** Additional CSS class */
  className?: string;
  /** Position offset from bottom (in px) */
  bottomOffset?: number;
}

// ============================================
// DEFAULT NAVIGATION ITEMS
// ============================================

const defaultNavItems: NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    icon: ({ className, style }) => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        style={style}
      >
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    id: 'flow',
    label: 'Flow',
    icon: ({ className, style }) => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        style={style}
      >
        <path d="M12 2v20M2 12h20" />
        <circle cx="12" cy="12" r="10" />
      </svg>
    ),
  },
  {
    id: 'garden',
    label: 'Garden',
    icon: ({ className, style }) => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        style={style}
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M12 8v4" />
        <path d="M12 16h.01" />
      </svg>
    ),
  },
  {
    id: 'insights',
    label: 'Insights',
    icon: ({ className, style }) => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        style={style}
      >
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
        <path d="M3 20h18" />
      </svg>
    ),
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: ({ className, style }) => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        style={style}
      >
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

// ============================================
// HAPTIC FEEDBACK
// ============================================

function triggerHaptic(type: 'light' | 'medium' | 'heavy' = 'light') {
  if (typeof navigator === 'undefined') return;
  
  // Check for vibration API
  if ('vibrate' in navigator) {
    const pattern = type === 'light' ? 10 : type === 'medium' ? 20 : 30;
    navigator.vibrate(pattern);
  }

  // iOS haptic feedback via impact
  const impactMap = {
    light: 'UIImpactFeedbackStyleLight',
    medium: 'UIImpactFeedbackStyleMedium',
    heavy: 'UIImpactFeedbackStyleHeavy',
  };

  // Check for iOS WKWebView haptic
  const wkWebView = (window as unknown as { webkit?: { messageHandlers?: Record<string, unknown> } }).webkit;
  if (wkWebView?.messageHandlers?.hapticFeedback) {
    // iOS WKWebView haptic
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (wkWebView.messageHandlers.hapticFeedback as any).postMessage(impactMap[type]);
    } catch {
      // Silent fail
    }
  }
}

// ============================================
// ANIMATION CONFIGURATIONS
// ============================================

const springTransition = {
  type: 'spring',
  stiffness: 400,
  damping: 30,
  mass: 0.8,
};

const iconSpring = {
  type: 'spring',
  stiffness: 500,
  damping: 25,
  mass: 0.6,
};

// ============================================
// COMPONENT: NavItemButton
// ============================================

interface NavItemButtonProps {
  item: NavItem;
  isActive: boolean;
  onClick: () => void;
  index: number;
}

function NavItemButton({ item, isActive, onClick, index }: NavItemButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const isTouchDevice = useTouchDevice();
  const controls = useAnimation();

  const handleClick = useCallback(async () => {
    if (item.disabled) return;

    // Touch feedback animation
    if (!prefersReducedMotion) {
      await controls.start({
        scale: 0.95,
        transition: { duration: 0.05 },
      });
      await controls.start({
        scale: 1,
        transition: springTransition,
      });
    }

    onClick();
  }, [controls, item.disabled, onClick, prefersReducedMotion]);

  // Active state styles
  const activeStyles: React.CSSProperties = isActive
    ? {
        color: colors.primary.cyan,
        filter: `drop-shadow(0 0 12px ${colors.primary.cyan}40)`,
      }
    : {
        color: colors.text.secondary,
        opacity: 0.6,
      };

  // Icon animation variants
  const iconVariants = {
    active: {
      y: -8,
      scale: 1.15,
      transition: iconSpring,
    },
    inactive: {
      y: 0,
      scale: 1,
      transition: iconSpring,
    },
  };

  // Label animation variants
  const labelVariants = {
    active: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.2, delay: 0.05 },
    },
    inactive: {
      opacity: 0,
      y: 4,
      transition: { duration: 0.15 },
    },
  };

  // Indicator animation
  const indicatorVariants = {
    active: {
      scale: 1,
      opacity: 1,
      transition: springTransition,
    },
    inactive: {
      scale: 0,
      opacity: 0,
      transition: { duration: 0.15 },
    },
  };

  return (
    <motion.button
      animate={controls}
      whileHover={!isTouchDevice && !item.disabled ? { scale: 1.05 } : undefined}
      whileTap={!item.disabled ? { scale: 0.95 } : undefined}
      onClick={handleClick}
      disabled={item.disabled}
      className="orbital-nav-item"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: 56,
        height: 56,
        minWidth: 44,
        minHeight: 44,
        borderRadius: 16,
        background: 'transparent',
        border: 'none',
        cursor: item.disabled ? 'not-allowed' : 'pointer',
        position: 'relative',
        outline: 'none',
        WebkitTapHighlightColor: 'transparent',
      }}
      aria-label={item.label}
      aria-current={isActive ? 'page' : undefined}
      tabIndex={item.disabled ? -1 : 0}
      role="tab"
    >
      {/* Active indicator dot */}
      <motion.div
        variants={indicatorVariants}
        initial="inactive"
        animate={isActive ? 'active' : 'inactive'}
        style={{
          position: 'absolute',
          top: 4,
          width: 4,
          height: 4,
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${colors.primary.cyan}, ${colors.primary.blue})`,
          boxShadow: `0 0 8px ${colors.primary.cyan}`,
        }}
      />

      {/* Icon */}
      <motion.div
        variants={iconVariants}
        initial="inactive"
        animate={isActive ? 'active' : 'inactive'}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 24,
          height: 24,
          ...activeStyles,
        }}
      >
        <item.icon
          className="orbital-nav-icon"
          style={{
            width: '100%',
            height: '100%',
          }}
        />
        
        {/* Badge */}
        {item.badge && item.badge > 0 && (
          <span
            style={{
              position: 'absolute',
              top: -2,
              right: -2,
              minWidth: 16,
              height: 16,
              padding: '0 4px',
              borderRadius: 8,
              background: colors.spending.coral,
              color: '#fff',
              fontSize: 10,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 2px 8px ${colors.spending.coral}60`,
            }}
          >
            {item.badge > 99 ? '99+' : item.badge}
          </span>
        )}
      </motion.div>

      {/* Label */}
      <motion.span
        variants={labelVariants}
        initial="inactive"
        animate={isActive ? 'active' : 'inactive'}
        style={{
          position: 'absolute',
          bottom: 4,
          fontSize: 10,
          fontWeight: 500,
          color: isActive ? colors.primary.cyan : colors.text.tertiary,
          whiteSpace: 'nowrap',
          letterSpacing: '-0.01em',
        }}
      >
        {item.label}
      </motion.span>
    </motion.button>
  );
}

// ============================================
// COMPONENT: OrbitalNav
// ============================================

export function OrbitalNav({
  activeTab,
  onTabChange,
  items = defaultNavItems,
  hapticFeedback = true,
  className = '',
  bottomOffset = 64,
}: OrbitalNavProps) {
  const prefersReducedMotion = useReducedMotion();

  const handleTabChange = useCallback(
    (tabId: NavItemId) => {
      if (tabId === activeTab) return;

      // Trigger haptic feedback
      if (hapticFeedback) {
        triggerHaptic('light');
      }

      onTabChange(tabId);
    },
    [activeTab, hapticFeedback, onTabChange]
  );

  // Container animation
  const containerVariants = {
    hidden: {
      y: 100,
      opacity: 0,
    },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 25,
        mass: 0.8,
        staggerChildren: 0.05,
        delayChildren: 0.2,
      },
    },
  };

  const itemContainerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: springTransition,
    },
  };

  return (
    <motion.nav
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={`orbital-nav ${className}`}
      style={{
        position: 'fixed',
        bottom: bottomOffset,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '8px 12px',
        height: 64,
        minWidth: 280,
        maxWidth: 'calc(100% - 32px)',
        borderRadius: 32,
        background: glass.nav.background,
        backdropFilter: glass.nav.backdropFilter,
        WebkitBackdropFilter: glass.nav.backdropFilter,
        border: glass.nav.border,
        boxShadow: glass.nav.boxShadow,
      }}
      role="tablist"
      aria-label="Main navigation"
    >
      {/* Inner glow line */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 12,
          right: 12,
          height: 1,
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)',
          borderRadius: '1px 1px 0 0',
          pointerEvents: 'none',
        }}
      />

      {/* Nav items */}
      {items.map((item, index) => (
        <motion.div
          key={item.id}
          variants={itemContainerVariants}
          style={{ display: 'flex' }}
        >
          <NavItemButton
            item={item}
            isActive={activeTab === item.id}
            onClick={() => handleTabChange(item.id)}
            index={index}
          />
        </motion.div>
      ))}
    </motion.nav>
  );
}

// ============================================
// COMPONENT: OrbitalNavCompact
// ============================================

interface OrbitalNavCompactProps extends Omit<OrbitalNavProps, 'items'> {
  /** Show only icons, no labels */
  showLabels?: boolean;
}

export function OrbitalNavCompact({
  showLabels = false,
  ...props
}: OrbitalNavCompactProps) {
  return (
    <OrbitalNav
      {...props}
      items={defaultNavItems.map(item => ({
        ...item,
        label: showLabels ? item.label : '',
      }))}
    />
  );
}

// ============================================
// EXPORTS
// ============================================

export default OrbitalNav;
