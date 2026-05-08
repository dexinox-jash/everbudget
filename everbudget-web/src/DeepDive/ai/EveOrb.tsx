/**
 * ============================================
 * EVE ORB - Floating AI Companion
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * A floating AI companion orb with breathing animation,
 * gradient mesh interior, and state-based visual feedback.
 * 
 * @module EveOrb
 * @requires framer-motion
 * @requires lucide-react
 */

import React, { useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useAnimation, Variants } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { colors, spacing, shadows, borderRadius } from '../design-system/tokens';

// ============================================
// TYPES & INTERFACES
// ============================================

export interface EveOrbProps {
  /** Callback when orb is clicked */
  onClick?: () => void;
  /** Whether AI is currently processing/thinking */
  isThinking?: boolean;
  /** Number of unread notifications to display */
  hasNotifications?: number;
  /** Custom pulse color for thinking state */
  pulseColor?: string;
  /** Current state of the orb */
  state?: 'idle' | 'thinking' | 'active' | 'hover';
  /** Custom className */
  className?: string;
  /** Accessibility label */
  ariaLabel?: string;
  /** Whether the orb is expanded/active */
  isActive?: boolean;
}

// ============================================
// ANIMATION CONFIGURATIONS
// ============================================

/** Breathing animation - subtle scale pulse */
const breatheVariants: Variants = {
  idle: {
    scale: [1, 1.05, 1],
    transition: {
      duration: 4,
      ease: 'easeInOut',
      repeat: Infinity,
      repeatType: 'loop',
    },
  },
  hover: {
    scale: 1.1,
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  },
  active: {
    scale: 0,
    opacity: 0,
    transition: {
      duration: 0.3,
      ease: 'easeInOut',
    },
  },
  thinking: {
    scale: [1, 1.08, 1],
    transition: {
      duration: 0.8,
      ease: 'easeInOut',
      repeat: Infinity,
    },
  },
};

/** Glow pulse animation */
const glowVariants: Variants = {
  idle: {
    boxShadow: [
      `0 0 12px ${colors.primary.cyan}33`,
      `0 0 24px ${colors.primary.cyan}4D`,
      `0 0 12px ${colors.primary.cyan}33`,
    ],
    transition: {
      duration: 4,
      ease: 'easeInOut',
      repeat: Infinity,
    },
  },
  hover: {
    boxShadow: `0 0 32px ${colors.primary.cyan}66`,
    transition: { duration: 0.3 },
  },
  thinking: {
    boxShadow: [
      `0 0 20px ${colors.primary.cyan}66`,
      `0 0 40px ${colors.primary.cyan}99`,
      `0 0 20px ${colors.primary.cyan}66`,
    ],
    transition: {
      duration: 0.8,
      ease: 'easeInOut',
      repeat: Infinity,
    },
  },
};

/** Ripple animation for thinking state */
const rippleVariants: Variants = {
  initial: {
    scale: 1,
    opacity: 0.6,
  },
  animate: {
    scale: 2.5,
    opacity: 0,
    transition: {
      duration: 2,
      ease: 'easeOut',
      repeat: Infinity,
    },
  },
};

/** Inner gradient mesh animation */
const meshGradientVariants: Variants = {
  animate: {
    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
    transition: {
      duration: 20,
      ease: 'linear',
      repeat: Infinity,
    },
  },
};

/** Notification badge animation */
const badgeVariants: Variants = {
  initial: { scale: 0, opacity: 0 },
  animate: {
    scale: 1,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 500,
      damping: 25,
    },
  },
  exit: {
    scale: 0,
    opacity: 0,
    transition: { duration: 0.2 },
  },
};

/** Sparkle icon animation */
const sparkleVariants: Variants = {
  idle: {
    rotate: 0,
    scale: 1,
  },
  thinking: {
    rotate: [0, 15, -15, 0],
    scale: [1, 1.1, 1],
    transition: {
      duration: 1.5,
      ease: 'easeInOut',
      repeat: Infinity,
    },
  },
};

// ============================================
// COMPONENT
// ============================================

export const EveOrb: React.FC<EveOrbProps> = ({
  onClick,
  isThinking = false,
  hasNotifications = 0,
  pulseColor = colors.primary.cyan,
  state: controlledState,
  className = '',
  ariaLabel = 'Open AI assistant',
  isActive = false,
}) => {
  const controls = useAnimation();
  const [isHovered, setIsHovered] = React.useState(false);

  // Determine current state
  const currentState = controlledState || (isThinking ? 'thinking' : isActive ? 'active' : isHovered ? 'hover' : 'idle');

  // Animate state changes
  useEffect(() => {
    controls.start(currentState);
  }, [currentState, controls]);

  // Handle click with haptic feedback
  const handleClick = useCallback(() => {
    // Trigger light haptic if available
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10);
    }
    onClick?.();
  }, [onClick]);

  // Handle keyboard interaction
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleClick();
      }
    },
    [handleClick]
  );

  return (
    <motion.div
      className={`fixed z-50 ${className}`}
      style={{
        bottom: spacing['6'],
        right: spacing['6'],
      }}
      initial="initial"
      animate="animate"
    >
      {/* Ripple effects for thinking state */}
      <AnimatePresence>
        {isThinking && (
          <>
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  background: `radial-gradient(circle, ${pulseColor}20 0%, transparent 70%)`,
                }}
                variants={rippleVariants}
                initial="initial"
                animate="animate"
                exit={{ opacity: 0 }}
                transition={{ delay: i * 0.3 }}
              />
            ))}
          </>
        )}
      </AnimatePresence>

      {/* Main Orb Button */}
      <motion.button
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsHovered(true)}
        onBlur={() => setIsHovered(false)}
        animate={controls}
        variants={breatheVariants}
        whileTap={{ scale: 0.95 }}
        className="relative w-14 h-14 rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0F]"
        style={{
          borderRadius: borderRadius.pill,
          boxShadow: shadows.glowCyan,
        }}
        aria-label={ariaLabel}
        role="button"
        tabIndex={0}
      >
        {/* Glow layer */}
        <motion.div
          className="absolute inset-0 rounded-full"
          variants={glowVariants}
          animate={currentState}
          style={{
            background: `linear-gradient(135deg, ${colors.primary.cyan} 0%, ${colors.primary.blue} 100%)`,
          }}
        />

        {/* Gradient mesh interior */}
        <motion.div
          className="absolute inset-1 rounded-full overflow-hidden"
          variants={meshGradientVariants}
          animate="animate"
          style={{
            background: `
              radial-gradient(at 30% 30%, ${colors.primary.cyan}80 0%, transparent 50%),
              radial-gradient(at 70% 30%, ${colors.primary.blue}80 0%, transparent 50%),
              radial-gradient(at 50% 70%, ${colors.income.mint}60 0%, transparent 50%),
              linear-gradient(135deg, ${colors.primary.cyan}40 0%, ${colors.primary.blue}60 100%)
            `,
            backgroundSize: '200% 200%',
          }}
        />

        {/* Inner highlight */}
        <div
          className="absolute top-1 left-1/2 -translate-x-1/2 w-8 h-4 rounded-full opacity-40 pointer-events-none"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.4) 0%, transparent 100%)',
          }}
        />

        {/* Sparkle icon */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          variants={sparkleVariants}
          animate={isThinking ? 'thinking' : 'idle'}
        >
          <Sparkles
            size={24}
            color="#FFFFFF"
            strokeWidth={2}
            className="drop-shadow-lg"
          />
        </motion.div>

        {/* Processing indicator */}
        <AnimatePresence>
          {isThinking && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap"
            >
              <span
                className="text-xs font-medium px-2 py-1 rounded-full"
                style={{
                  background: colors.glass[200],
                  color: colors.text.secondary,
                  backdropFilter: 'blur(8px)',
                }}
              >
                Processing...
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Notification badge */}
      <AnimatePresence>
        {hasNotifications > 0 && !isActive && (
          <motion.div
            variants={badgeVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="absolute -top-1 -right-1 min-w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold"
            style={{
              background: colors.spending.rose,
              color: colors.text.primary,
              boxShadow: shadows.glassSm,
              padding: '0 6px',
            }}
            aria-label={`${hasNotifications} notifications`}
          >
            {hasNotifications > 99 ? '99+' : hasNotifications}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tooltip on hover */}
      <AnimatePresence>
        {isHovered && !isActive && !isThinking && (
          <motion.div
            initial={{ opacity: 0, x: -10, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -10, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3 py-2 rounded-xl whitespace-nowrap pointer-events-none"
            style={{
              background: colors.glass[200],
              backdropFilter: 'blur(16px)',
              border: `1px solid ${colors.glass.border}`,
            }}
          >
            <span className="text-sm text-white font-medium">Ask Eve</span>
            <div
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2 h-2 rotate-45"
              style={{
                background: colors.glass[200],
                borderRight: `1px solid ${colors.glass.border}`,
                borderTop: `1px solid ${colors.glass.border}`,
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ============================================
// DISPLAY NAME
// ============================================

EveOrb.displayName = 'EveOrb';

export default EveOrb;
