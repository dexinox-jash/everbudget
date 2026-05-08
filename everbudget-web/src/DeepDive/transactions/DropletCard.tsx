/**
 * ============================================
 * DROPLET CARD - SWIPEABLE TRANSACTION CARD
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Glass-morphism transaction card with:
 * - Swipe actions (categorize/delete)
 * - Spring physics animations
 * - Haptic feedback
 * - Micro-interactions (press, release, add)
 * - Accessibility support
 */

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { motion, useMotionValue, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import { useSwipeGesture, SwipeDirection } from './useSwipeGesture';

// ============================================
// TYPES
// ============================================

export interface Transaction {
  id: string;
  merchant: string;
  amount: number;
  currency: string;
  category: string;
  categoryIcon: string;
  categoryColor: string;
  date: Date;
  type: 'income' | 'expense';
  notes?: string;
  receiptUrl?: string;
}

export interface DropletCardProps {
  /** Transaction data */
  transaction: Transaction;
  /** Called when card is swiped left (delete) */
  onSwipeLeft?: (transaction: Transaction) => void;
  /** Called when card is swiped right (categorize) */
  onSwipeRight?: (transaction: Transaction) => void;
  /** Called when card is pressed */
  onPress?: (transaction: Transaction) => void;
  /** Additional CSS class */
  className?: string;
  /** Animation delay for stagger effect */
  index?: number;
  /** Whether card is being added (for entrance animation) */
  isNew?: boolean;
  /** Disable swipe interactions */
  disableSwipe?: boolean;
  /** Reduced motion preference */
  reducedMotion?: boolean;
}

// ============================================
// CONFIGURATION
// ============================================

const SWIPE_CONFIG = {
  threshold: 100,
  spring: {
    stiffness: 500,
    damping: 30,
    mass: 0.8,
  },
  revealAnimation: {
    opacity: { min: 0, max: 1 },
    scale: { min: 0.8, max: 1 },
  },
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Format currency amount
 */
function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));
}

/**
 * Format relative date
 */
function formatRelativeDate(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Trigger haptic feedback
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

// ============================================
// CATEGORY ICON COMPONENT
// ============================================

interface CategoryIconProps {
  icon: string;
  color: string;
  size?: number;
}

const CategoryIcon: React.FC<CategoryIconProps> = ({ icon, color, size = 48 }) => {
  // Map common category names to emoji/icons
  const iconMap: Record<string, string> = {
    'food': '🍔',
    'restaurant': '🍽️',
    'grocery': '🛒',
    'shopping': '🛍️',
    'transport': '🚗',
    'travel': '✈️',
    'entertainment': '🎬',
    'health': '💊',
    'fitness': '💪',
    'education': '📚',
    'bills': '📄',
    'utilities': '💡',
    'rent': '🏠',
    'salary': '💰',
    'investment': '📈',
    'subscription': '🔄',
    'coffee': '☕',
    'default': '💳',
  };

  const displayIcon = iconMap[icon.toLowerCase()] || icon;

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: `linear-gradient(135deg, ${color}40 0%, ${color}20 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.5,
        border: `1px solid ${color}30`,
        flexShrink: 0,
      }}
    >
      {displayIcon}
    </div>
  );
};

// ============================================
// SWIPE ACTION BACKGROUND
// ============================================

interface SwipeActionBackgroundProps {
  direction: 'left' | 'right';
  progress: number;
}

const SwipeActionBackground: React.FC<SwipeActionBackgroundProps> = ({ direction, progress }) => {
  const isRight = direction === 'right';
  
  // Cyan gradient for categorize (right), coral for delete (left)
  const gradient = isRight 
    ? 'linear-gradient(135deg, #00F5FF 0%, #0080FF 100%)'
    : 'linear-gradient(135deg, #FF6B6B 0%, #FF006E 100%)';
  
  const Icon = isRight ? (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ) : (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );

  const label = isRight ? 'Categorize' : 'Delete';

  return (
    <motion.div
      style={{
        position: 'absolute',
        inset: 0,
        background: gradient,
        display: 'flex',
        alignItems: 'center',
        justifyContent: isRight ? 'flex-start' : 'flex-end',
        padding: '0 24px',
        borderRadius: '24px',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: Math.min(progress * 1.5, 1) }}
    >
      <motion.div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '4px',
          color: '#FFFFFF',
        }}
        animate={{
          scale: 0.8 + progress * 0.2,
          x: isRight ? -10 + progress * 10 : 10 - progress * 10,
        }}
      >
        {Icon}
        <span style={{ fontSize: '12px', fontWeight: 500 }}>{label}</span>
      </motion.div>
    </motion.div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================

export const DropletCard: React.FC<DropletCardProps> = ({
  transaction,
  onSwipeLeft,
  onSwipeRight,
  onPress,
  className = '',
  index = 0,
  isNew = false,
  disableSwipe = false,
  reducedMotion = false,
}) => {
  const [isPressed, setIsPressed] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState<SwipeDirection>('none');
  const [isExiting, setIsExiting] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Motion values for smooth drag
  const x = useMotionValue(0);
  const springX = useSpring(x, SWIPE_CONFIG.spring);
  
  // Transform for reveal animations
  const revealProgress = useTransform(
    springX,
    [-SWIPE_CONFIG.threshold, 0, SWIPE_CONFIG.threshold],
    [1, 0, 1]
  );

  // Handle swipe completion
  const handleSwipeComplete = useCallback((direction: SwipeDirection) => {
    if (direction === 'left' && onSwipeLeft) {
      triggerHaptic('medium');
      setIsExiting(true);
      setTimeout(() => onSwipeLeft(transaction), 300);
    } else if (direction === 'right' && onSwipeRight) {
      triggerHaptic('medium');
      setIsExiting(true);
      setTimeout(() => onSwipeRight(transaction), 300);
    }
  }, [onSwipeLeft, onSwipeRight, transaction]);

  // Swipe gesture hook
  const { state, binders } = useSwipeGesture(
    {
      threshold: SWIPE_CONFIG.threshold,
      hapticFeedback: !reducedMotion,
    },
    {
      onSwipeMove: (swipeState) => {
        x.set(swipeState.deltaX);
        setSwipeDirection(swipeState.direction);
      },
      onSwipeEnd: (swipeState, completed) => {
        if (completed) {
          handleSwipeComplete(swipeState.direction);
        }
        // Spring back to center
        x.set(0);
        setSwipeDirection('none');
      },
    }
  );

  // Handle press
  const handlePressStart = useCallback(() => {
    setIsPressed(true);
    if (!reducedMotion) {
      triggerHaptic('light');
    }
  }, [reducedMotion]);

  const handlePressEnd = useCallback(() => {
    setIsPressed(false);
  }, []);

  const handleClick = useCallback(() => {
    onPress?.(transaction);
  }, [onPress, transaction]);

  // Animation variants
  const cardVariants = {
    initial: { 
      opacity: 0, 
      y: -30,
      scale: 0.95,
    },
    animate: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 400,
        damping: 25,
        delay: index * 0.05,
      },
    },
    exit: { 
      opacity: 0, 
      x: swipeDirection === 'left' ? -200 : swipeDirection === 'right' ? 200 : 0,
      scale: 0.9,
      transition: { duration: 0.3 },
    },
    press: {
      scale: 0.98,
      transition: { duration: 0.1 },
    },
  };

  // Format amount with color
  const isIncome = transaction.type === 'income';
  const amountColor = isIncome ? '#00FFA3' : '#FFFFFF';
  const amountPrefix = isIncome ? '+' : '-';

  return (
    <motion.div
      ref={cardRef}
      className={`droplet-card-wrapper ${className}`}
      style={{
        position: 'relative',
        marginBottom: '12px',
        touchAction: disableSwipe ? 'auto' : 'pan-y',
      }}
      variants={cardVariants}
      initial={isNew ? 'initial' : false}
      animate={isExiting ? 'exit' : isPressed ? 'press' : 'animate'}
      exit="exit"
      layout
    >
      {/* Swipe action backgrounds */}
      {!disableSwipe && (
        <>
          {/* Right swipe background (categorize) */}
          <motion.div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: useTransform(springX, [0, SWIPE_CONFIG.threshold], [0, 1]),
              pointerEvents: 'none',
            }}
          >
            <SwipeActionBackground direction="right" progress={state.progress} />
          </motion.div>
          
          {/* Left swipe background (delete) */}
          <motion.div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: useTransform(springX, [-SWIPE_CONFIG.threshold, 0], [1, 0]),
              pointerEvents: 'none',
            }}
          >
            <SwipeActionBackground direction="left" progress={state.progress} />
          </motion.div>
        </>
      )}

      {/* Main card */}
      <motion.div
        className="glass-card droplet-card"
        style={{
          x: springX,
          cursor: onPress ? 'pointer' : 'default',
          position: 'relative',
          zIndex: 1,
        }}
        {...(!disableSwipe ? binders : {})}
        onMouseDown={handlePressStart}
        onMouseUp={handlePressEnd}
        onMouseLeave={handlePressEnd}
        onTouchStart={handlePressStart}
        onTouchEnd={handlePressEnd}
        onClick={handleClick}
        whileTap={reducedMotion ? undefined : { scale: 0.98 }}
        role="button"
        tabIndex={0}
        aria-label={`${transaction.merchant}, ${amountPrefix}${formatCurrency(transaction.amount, transaction.currency)}, ${transaction.category}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            handleClick();
          }
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            padding: '16px',
          }}
        >
          {/* Category Icon */}
          <CategoryIcon 
            icon={transaction.categoryIcon} 
            color={transaction.categoryColor} 
          />

          {/* Content */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Merchant Name */}
            <h4
              style={{
                margin: 0,
                fontSize: 'clamp(0.9375rem, 2vw, 1rem)',
                fontWeight: 600,
                color: '#FFFFFF',
                letterSpacing: '-0.01em',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {transaction.merchant}
            </h4>

            {/* Category & Time */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '4px',
              }}
            >
              {/* Category Pill */}
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  background: `${transaction.categoryColor}20`,
                  color: transaction.categoryColor,
                  fontSize: 'clamp(0.6875rem, 1.5vw, 0.75rem)',
                  fontWeight: 500,
                  textTransform: 'capitalize',
                }}
              >
                {transaction.category}
              </span>

              {/* Time */}
              <span
                style={{
                  fontSize: 'clamp(0.6875rem, 1.5vw, 0.75rem)',
                  color: 'rgba(255, 255, 255, 0.48)',
                }}
              >
                {formatRelativeDate(transaction.date)}
              </span>
            </div>

            {/* Notes (if present) */}
            {transaction.notes && (
              <p
                style={{
                  margin: '4px 0 0',
                  fontSize: 'clamp(0.75rem, 1.5vw, 0.8125rem)',
                  color: 'rgba(255, 255, 255, 0.48)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {transaction.notes}
              </p>
            )}
          </div>

          {/* Amount */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontSize: 'clamp(1rem, 2.5vw, 1.125rem)',
                fontWeight: 600,
                color: amountColor,
                letterSpacing: '-0.01em',
              }}
            >
              {amountPrefix}{formatCurrency(transaction.amount, transaction.currency)}
            </span>
            
            {/* Receipt indicator */}
            {transaction.receiptUrl && (
              <span
                style={{
                  marginTop: '4px',
                  fontSize: '11px',
                  color: 'rgba(255, 255, 255, 0.32)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
                Receipt
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ============================================
// DROPLET CARD LIST (For staggered animations)
// ============================================

interface DropletCardListProps {
  transactions: Transaction[];
  onSwipeLeft?: (transaction: Transaction) => void;
  onSwipeRight?: (transaction: Transaction) => void;
  onPress?: (transaction: Transaction) => void;
  className?: string;
  reducedMotion?: boolean;
}

export const DropletCardList: React.FC<DropletCardListProps> = ({
  transactions,
  onSwipeLeft,
  onSwipeRight,
  onPress,
  className = '',
  reducedMotion = false,
}) => {
  return (
    <motion.div
      className={`droplet-card-list ${className}`}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: 0.05,
            delayChildren: 0.1,
          },
        },
      }}
    >
      <AnimatePresence mode="popLayout">
        {transactions.map((transaction, index) => (
          <DropletCard
            key={transaction.id}
            transaction={transaction}
            onSwipeLeft={onSwipeLeft}
            onSwipeRight={onSwipeRight}
            onPress={onPress}
            index={index}
            reducedMotion={reducedMotion}
          />
        ))}
      </AnimatePresence>
    </motion.div>
  );
};

// ============================================
// EXPORTS
// ============================================

export default DropletCard;
