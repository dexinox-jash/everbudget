/**
 * ============================================
 * QUICK ACTIONS FAB COMPONENT
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Morphing Floating Action Button featuring:
 * - 56px circular button that expands to menu
 * - Spring physics animations
 * - Backdrop blur when expanded
 * - 3-4 quick action items
 * - Accessible keyboard navigation
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { colors, glass, spacing, borderRadius, shadows } from '../design-system/tokens';

// ============================================
// TYPES
// ============================================

export interface QuickAction {
  /** Unique identifier */
  id: string;
  /** Action label */
  label: string;
  /** Icon component or element */
  icon: React.ReactNode;
  /** Action handler */
  onClick: () => void;
  /** Optional color override */
  color?: string;
  /** Disabled state */
  disabled?: boolean;
}

export interface QuickActionsFABProps {
  /** Array of quick actions */
  actions: QuickAction[];
  /** FAB position on screen */
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  /** Offset from edges */
  offset?: { x: number; y: number };
  /** Main FAB icon (when closed) */
  icon?: React.ReactNode;
  /** Callback when menu opens/closes */
  onToggle?: (isOpen: boolean) => void;
  /** Additional CSS class */
  className?: string;
  /** Z-index */
  zIndex?: number;
}

// ============================================
// DEFAULT ICONS
// ============================================

function PlusIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

// ============================================
// POSITION UTILITIES
// ============================================

function getPositionStyles(
  position: QuickActionsFABProps['position'],
  offset: { x: number; y: number }
): React.CSSProperties {
  const base: React.CSSProperties = {
    position: 'fixed',
  };

  switch (position) {
    case 'bottom-left':
      return { ...base, left: offset.x, bottom: offset.y };
    case 'top-right':
      return { ...base, right: offset.x, top: offset.y };
    case 'top-left':
      return { ...base, left: offset.x, top: offset.y };
    case 'bottom-right':
    default:
      return { ...base, right: offset.x, bottom: offset.y };
  }
}

// ============================================
// BACKDROP COMPONENT
// ============================================

interface BackdropProps {
  isVisible: boolean;
  onClick: () => void;
  zIndex: number;
}

function Backdrop({ isVisible, onClick, zIndex }: BackdropProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClick}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(4px)',
            zIndex: zIndex - 1,
          }}
        />
      )}
    </AnimatePresence>
  );
}

// ============================================
// ACTION ITEM COMPONENT
// ============================================

interface ActionItemProps {
  action: QuickAction;
  index: number;
  isExpanded: boolean;
  position: QuickActionsFABProps['position'];
  onClick: () => void;
}

function ActionItem({ action, index, isExpanded, position, onClick }: ActionItemProps) {
  const isRightSide = position?.includes('right') ?? true;
  const isTopSide = position?.includes('top') ?? false;

  // Calculate position offset based on index
  const getOffset = () => {
    const spacing = 64; // Space between items
    const offset = (index + 1) * spacing;

    if (isTopSide) {
      return { y: offset };
    }
    return { y: -offset };
  };

  const offset = getOffset();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 0 }}
      animate={{
        opacity: isExpanded ? 1 : 0,
        scale: isExpanded ? 1 : 0.8,
        y: isExpanded ? offset.y : 0,
      }}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 25,
        delay: isExpanded ? index * 0.05 : 0,
      }}
      style={{
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        gap: spacing['3'],
        flexDirection: isRightSide ? 'row-reverse' : 'row',
        pointerEvents: isExpanded ? 'auto' : 'none',
      }}
    >
      {/* Label */}
      <motion.span
        initial={{ opacity: 0, x: isRightSide ? 10 : -10 }}
        animate={{
          opacity: isExpanded ? 1 : 0,
          x: isExpanded ? 0 : isRightSide ? 10 : -10,
        }}
        transition={{ delay: isExpanded ? 0.1 + index * 0.05 : 0 }}
        style={{
          fontSize: '14px',
          fontWeight: 500,
          color: colors.text.primary,
          background: 'rgba(0, 0, 0, 0.6)',
          padding: `${spacing['1']} ${spacing['3']}`,
          borderRadius: borderRadius.md,
          whiteSpace: 'nowrap',
          backdropFilter: 'blur(8px)',
        }}
      >
        {action.label}
      </motion.span>

      {/* Button */}
      <motion.button
        onClick={onClick}
        disabled={action.disabled}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          background: action.color || colors.elevated,
          border: `1px solid ${colors.glass.border}`,
          boxShadow: shadows.glass,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: action.disabled ? 'not-allowed' : 'pointer',
          opacity: action.disabled ? 0.5 : 1,
          color: colors.text.primary,
          transition: 'all 0.2s ease',
        }}
      >
        {action.icon}
      </motion.button>
    </motion.div>
  );
}

// ============================================
// MAIN COMPONENT
// ============================================

export function QuickActionsFAB({
  actions,
  position = 'bottom-right',
  offset = { x: 24, y: 24 },
  icon,
  onToggle,
  className = '',
  zIndex = 1000,
}: QuickActionsFABProps) {
  const [isOpen, setIsOpen] = useState(false);
  const fabRef = useRef<HTMLButtonElement>(null);

  // Toggle menu
  const toggleMenu = useCallback(() => {
    const newState = !isOpen;
    setIsOpen(newState);
    onToggle?.(newState);
  }, [isOpen, onToggle]);

  // Close menu
  const closeMenu = useCallback(() => {
    setIsOpen(false);
    onToggle?.(false);
  }, [onToggle]);

  // Handle action click
  const handleActionClick = useCallback(
    (action: QuickAction) => {
      action.onClick();
      closeMenu();
    },
    [closeMenu]
  );

  // Close on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        closeMenu();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeMenu]);

  // Position styles
  const positionStyles = getPositionStyles(position, offset);

  // FAB animation variants
  const fabVariants = {
    closed: {
      rotate: 0,
      scale: 1,
    },
    open: {
      rotate: 135,
      scale: 1.05,
    },
  };

  return (
    <>
      {/* Backdrop */}
      <Backdrop isVisible={isOpen} onClick={closeMenu} zIndex={zIndex} />

      {/* FAB Container */}
      <div
        className={`quick-actions-fab ${className}`}
        style={{
          ...positionStyles,
          zIndex,
          display: 'flex',
          flexDirection: 'column',
          alignItems: position?.includes('left') ? 'flex-start' : 'flex-end',
        }}
      >
        {/* Action Items */}
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            marginBottom: spacing['2'],
            display: 'flex',
            flexDirection: 'column',
            alignItems: position?.includes('left') ? 'flex-start' : 'flex-end',
          }}
        >
          {actions.map((action, index) => (
            <ActionItem
              key={action.id}
              action={action}
              index={index}
              isExpanded={isOpen}
              position={position}
              onClick={() => handleActionClick(action)}
            />
          ))}
        </div>

        {/* Main FAB Button */}
        <motion.button
          ref={fabRef}
          onClick={toggleMenu}
          variants={fabVariants}
          animate={isOpen ? 'open' : 'closed'}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 20,
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          aria-label={isOpen ? 'Close quick actions' : 'Open quick actions'}
          aria-expanded={isOpen}
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${colors.primary.cyan} 0%, ${colors.primary.blue} 100%)`,
            border: 'none',
            boxShadow: `0 4px 20px ${colors.primary.cyan}40`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: colors.void,
            position: 'relative',
            zIndex: zIndex + 1,
          }}
        >
          {/* Icon morphing */}
          <AnimatePresence mode="wait">
            {isOpen ? (
              <motion.div
                key="close"
                initial={{ opacity: 0, rotate: -90 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 90 }}
                transition={{ duration: 0.2 }}
              >
                <CloseIcon />
              </motion.div>
            ) : (
              <motion.div
                key="open"
                initial={{ opacity: 0, rotate: 90 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: -90 }}
                transition={{ duration: 0.2 }}
              >
                {icon || <PlusIcon />}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pulse animation when closed */}
          {!isOpen && (
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.5, 0, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                background: colors.primary.cyan,
                zIndex: -1,
              }}
            />
          )}
        </motion.button>
      </div>
    </>
  );
}

// ============================================
// PRESETS
// ============================================

export function DefaultQuickActionsFAB({
  onAddTransaction,
  onScanReceipt,
  onSetGoal,
  onTransfer,
  ...props
}: Partial<QuickActionsFABProps> & {
  onAddTransaction?: () => void;
  onScanReceipt?: () => void;
  onSetGoal?: () => void;
  onTransfer?: () => void;
}) {
  const actions: QuickAction[] = [
    {
      id: 'add',
      label: 'Add Transaction',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      ),
      onClick: onAddTransaction || (() => {}),
      color: colors.income.mint,
    },
    {
      id: 'scan',
      label: 'Scan Receipt',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 7V5a2 2 0 0 1 2-2h2" />
          <path d="M17 3h2a2 2 0 0 1 2 2v2" />
          <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
          <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
        </svg>
      ),
      onClick: onScanReceipt || (() => {}),
      color: colors.primary.cyan,
    },
    {
      id: 'goal',
      label: 'Set Goal',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      ),
      onClick: onSetGoal || (() => {}),
      color: colors.chart.purple,
    },
    {
      id: 'transfer',
      label: 'Transfer',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17 1l4 4-4 4" />
          <path d="M3 11V9a4 4 0 0 1 4-4h14" />
          <path d="M7 23l-4-4 4-4" />
          <path d="M21 13v2a4 4 0 0 1-4 4H3" />
        </svg>
      ),
      onClick: onTransfer || (() => {}),
      color: colors.chart.orange,
    },
  ];

  return <QuickActionsFAB actions={actions} {...props} />;
}

// ============================================
// EXPORTS
// ============================================

export default QuickActionsFAB;
