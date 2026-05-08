/**
 * ============================================
 * EMPTY STATE - WATER RIPPLES ILLUSTRATION
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Empty state component with:
 * - Calm water surface illustration
 * - Animated ripples effect
 * - CTA button
 * - CSS-based animation (no external dependencies)
 * - Accessibility support
 * - Reduced motion support
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ============================================
// TYPES
// ============================================

export interface EmptyStateProps {
  /** Main title */
  title?: string;
  /** Subtitle/description */
  subtitle?: string;
  /** CTA button label */
  actionLabel?: string;
  /** CTA button click handler */
  onAction?: () => void;
  /** Custom illustration element */
  illustration?: React.ReactNode;
  /** Additional CSS class */
  className?: string;
  /** Reduced motion preference */
  reducedMotion?: boolean;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Secondary action label */
  secondaryActionLabel?: string;
  /** Secondary action handler */
  onSecondaryAction?: () => void;
}

// ============================================
// CONFIGURATION
// ============================================

const SIZE_CONFIG = {
  sm: {
    container: { padding: '32px', maxWidth: '280px' },
    illustration: { width: 120, height: 120 },
    title: { fontSize: '1.125rem' },
    subtitle: { fontSize: '0.875rem' },
  },
  md: {
    container: { padding: '48px', maxWidth: '360px' },
    illustration: { width: 180, height: 180 },
    title: { fontSize: '1.5rem' },
    subtitle: { fontSize: '1rem' },
  },
  lg: {
    container: { padding: '64px', maxWidth: '440px' },
    illustration: { width: 240, height: 240 },
    title: { fontSize: '1.875rem' },
    subtitle: { fontSize: '1.125rem' },
  },
};

// ============================================
// WATER RIPPLES ILLUSTRATION
// ============================================

interface WaterRipplesProps {
  width: number;
  height: number;
  reducedMotion?: boolean;
}

const WaterRipples: React.FC<WaterRipplesProps> = ({ width, height, reducedMotion }) => {
  const centerX = width / 2;
  const centerY = height / 2;

  if (reducedMotion) {
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* Static water surface */}
        <defs>
          <linearGradient id="waterGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(0, 245, 255, 0.3)" />
            <stop offset="100%" stopColor="rgba(0, 128, 255, 0.1)" />
          </linearGradient>
          <radialGradient id="dropGradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00F5FF" />
            <stop offset="100%" stopColor="#0080FF" />
          </radialGradient>
        </defs>
        
        {/* Water surface */}
        <ellipse
          cx={centerX}
          cy={centerY + 20}
          rx={width * 0.4}
          ry={height * 0.15}
          fill="url(#waterGradient)"
        />
        
        {/* Static ripples */}
        {[0, 1, 2].map((i) => (
          <ellipse
            key={i}
            cx={centerX}
            cy={centerY + 20}
            rx={width * (0.2 + i * 0.1)}
            ry={height * (0.08 + i * 0.04)}
            fill="none"
            stroke="rgba(0, 245, 255, 0.2)"
            strokeWidth={1}
          />
        ))}
        
        {/* Water drop */}
        <circle
          cx={centerX}
          cy={centerY - 30}
          r={12}
          fill="url(#dropGradient)"
        />
      </svg>
    );
  }

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        {/* Water surface gradient */}
        <linearGradient id="waterGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(0, 245, 255, 0.3)" />
          <stop offset="50%" stopColor="rgba(0, 128, 255, 0.15)" />
          <stop offset="100%" stopColor="rgba(0, 128, 255, 0.05)" />
        </linearGradient>
        
        {/* Drop gradient */}
        <radialGradient id="dropGradient" cx="30%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#00FFFF" />
          <stop offset="50%" stopColor="#00F5FF" />
          <stop offset="100%" stopColor="#0080FF" />
        </radialGradient>
        
        {/* Ripple gradient */}
        <radialGradient id="rippleGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(0, 245, 255, 0)" />
          <stop offset="80%" stopColor="rgba(0, 245, 255, 0.3)" />
          <stop offset="100%" stopColor="rgba(0, 245, 255, 0)" />
        </radialGradient>
        
        {/* Glow filter */}
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      
      {/* Animated ripples */}
      {[0, 1, 2, 3].map((i) => (
        <motion.ellipse
          key={`ripple-${i}`}
          cx={centerX}
          cy={centerY + 25}
          initial={{
            rx: 0,
            ry: 0,
            opacity: 0.6,
          }}
          animate={{
            rx: [width * 0.1, width * 0.45],
            ry: [height * 0.04, height * 0.18],
            opacity: [0.5, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            delay: i * 0.75,
            ease: 'easeOut',
          }}
          fill="none"
          stroke="rgba(0, 245, 255, 0.4)"
          strokeWidth={1.5}
        />
      ))}
      
      {/* Secondary ripples (smaller, faster) */}
      {[0, 1].map((i) => (
        <motion.ellipse
          key={`ripple-small-${i}`}
          cx={centerX}
          cy={centerY + 25}
          initial={{
            rx: 0,
            ry: 0,
            opacity: 0.4,
          }}
          animate={{
            rx: [width * 0.05, width * 0.25],
            ry: [height * 0.02, height * 0.1],
            opacity: [0.4, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 1 + 0.5,
            ease: 'easeOut',
          }}
          fill="none"
          stroke="rgba(0, 128, 255, 0.3)"
          strokeWidth={1}
        />
      ))}
      
      {/* Water surface base */}
      <motion.ellipse
        cx={centerX}
        cy={centerY + 25}
        rx={width * 0.35}
        ry={height * 0.12}
        fill="url(#waterGradient)"
        animate={{
          rx: [width * 0.35, width * 0.36, width * 0.35],
          ry: [height * 0.12, height * 0.125, height * 0.12],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      
      {/* Falling water drop */}
      <motion.g
        initial={{ y: -50, opacity: 0 }}
        animate={{
          y: [0, 60],
          opacity: [0, 1, 1, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          repeatDelay: 1,
          ease: 'easeIn',
          times: [0, 0.3, 0.9, 1],
        }}
      >
        <motion.ellipse
          cx={centerX}
          cy={centerY - 30}
          rx={10}
          ry={14}
          fill="url(#dropGradient)"
          filter="url(#glow)"
          animate={{
            ry: [14, 16, 12],
            rx: [10, 9, 11],
          }}
          transition={{
            duration: 0.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        {/* Drop highlight */}
        <ellipse
          cx={centerX - 3}
          cy={centerY - 35}
          rx={3}
          ry={4}
          fill="rgba(255, 255, 255, 0.6)"
        />
      </motion.g>
      
      {/* Splash effect when drop hits */}
      <motion.g
        initial={{ opacity: 0 }}
        animate={{
          opacity: [0, 1, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          repeatDelay: 1,
          times: [0, 0.5, 1],
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => {
          const angle = (i * 72 - 90) * (Math.PI / 180);
          const distance = 25;
          return (
            <motion.circle
              key={`splash-${i}`}
              cx={centerX + Math.cos(angle) * distance}
              cy={centerY + 25 + Math.sin(angle) * distance * 0.3}
              r={3}
              fill="#00F5FF"
              initial={{ scale: 0, opacity: 1 }}
              animate={{
                scale: [0, 1.5, 0],
                opacity: [1, 0.5, 0],
                x: [0, Math.cos(angle) * 15],
                y: [0, Math.sin(angle) * 5 - 10, Math.sin(angle) * 5 + 5],
              }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                repeatDelay: 1.4,
                delay: 0.6,
                ease: 'easeOut',
              }}
            />
          );
        })}
      </motion.g>
      
      {/* Subtle reflection */}
      <motion.ellipse
        cx={centerX}
        cy={centerY + 45}
        rx={width * 0.2}
        ry={height * 0.04}
        fill="rgba(0, 245, 255, 0.1)"
        animate={{
          opacity: [0.1, 0.2, 0.1],
          rx: [width * 0.2, width * 0.22, width * 0.2],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </svg>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No transactions yet',
  subtitle = 'Drop your first transaction to start tracking your finances',
  actionLabel = 'Add Transaction',
  onAction,
  illustration,
  className = '',
  reducedMotion = false,
  size = 'md',
  secondaryActionLabel,
  onSecondaryAction,
}) => {
  const config = SIZE_CONFIG[size];

  return (
    <motion.div
      className={`empty-state ${className}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: config.container.padding,
        maxWidth: config.container.maxWidth,
        margin: '0 auto',
        textAlign: 'center',
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: reducedMotion ? 0 : 0.5,
        ease: [0.4, 0, 0.2, 1],
      }}
    >
      {/* Illustration */}
      <motion.div
        className="empty-state-illustration"
        style={{
          marginBottom: '32px',
        }}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ 
          delay: reducedMotion ? 0 : 0.2,
          duration: reducedMotion ? 0 : 0.5,
          type: 'spring',
          stiffness: 200,
          damping: 20,
        }}
      >
        {illustration || (
          <WaterRipples
            width={config.illustration.width}
            height={config.illustration.height}
            reducedMotion={reducedMotion}
          />
        )}
      </motion.div>

      {/* Title */}
      <motion.h2
        className="empty-state-title"
        style={{
          margin: '0 0 12px',
          fontSize: config.title.fontSize,
          fontWeight: 600,
          color: '#FFFFFF',
          letterSpacing: '-0.02em',
          lineHeight: 1.3,
        }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ 
          delay: reducedMotion ? 0 : 0.3,
          duration: reducedMotion ? 0 : 0.4,
        }}
      >
        {title}
      </motion.h2>

      {/* Subtitle */}
      <motion.p
        className="empty-state-subtitle"
        style={{
          margin: '0 0 32px',
          fontSize: config.subtitle.fontSize,
          color: 'rgba(255, 255, 255, 0.48)',
          lineHeight: 1.6,
          maxWidth: '280px',
        }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ 
          delay: reducedMotion ? 0 : 0.4,
          duration: reducedMotion ? 0 : 0.4,
        }}
      >
        {subtitle}
      </motion.p>

      {/* Actions */}
      <motion.div
        className="empty-state-actions"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          alignItems: 'center',
        }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ 
          delay: reducedMotion ? 0 : 0.5,
          duration: reducedMotion ? 0 : 0.4,
        }}
      >
        {/* Primary CTA */}
        {onAction && (
          <motion.button
            className="glass-button-primary"
            onClick={onAction}
            whileHover={reducedMotion ? undefined : { scale: 1.02, y: -2 }}
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            style={{
              padding: '14px 32px',
              fontSize: '1rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            {actionLabel}
          </motion.button>
        )}

        {/* Secondary action */}
        {onSecondaryAction && secondaryActionLabel && (
          <motion.button
            className="glass-button"
            onClick={onSecondaryAction}
            whileHover={reducedMotion ? undefined : { scale: 1.02 }}
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            style={{
              padding: '12px 24px',
              fontSize: '0.9375rem',
              fontWeight: 500,
            }}
          >
            {secondaryActionLabel}
          </motion.button>
        )}
      </motion.div>

      {/* Decorative elements */}
      {!reducedMotion && (
        <>
          {/* Floating particles */}
          {[0, 1, 2].map((i) => (
            <motion.div
              key={`particle-${i}`}
              style={{
                position: 'absolute',
                width: 4 + i * 2,
                height: 4 + i * 2,
                borderRadius: '50%',
                background: 'rgba(0, 245, 255, 0.3)',
                pointerEvents: 'none',
              }}
              initial={{
                x: (i - 1) * 100,
                y: 50,
                opacity: 0,
              }}
              animate={{
                y: [50, -30, 50],
                opacity: [0, 0.6, 0],
              }}
              transition={{
                duration: 4 + i,
                repeat: Infinity,
                delay: i * 0.8,
                ease: 'easeInOut',
              }}
            />
          ))}
        </>
      )}
    </motion.div>
  );
};

// ============================================
// SPECIALIZED EMPTY STATES
// ============================================

export interface EmptyStateSearchProps extends Omit<EmptyStateProps, 'illustration' | 'title' | 'subtitle'> {
  searchTerm: string;
}

export const EmptyStateSearch: React.FC<EmptyStateSearchProps> = ({
  searchTerm,
  ...props
}) => (
  <EmptyState
    title="No results found"
    subtitle={`We couldn't find any transactions matching "${searchTerm}"`}
    actionLabel="Clear Search"
    {...props}
  />
);

export interface EmptyStateFilterProps extends Omit<EmptyStateProps, 'illustration' | 'title' | 'subtitle'> {
  filterCount: number;
}

export const EmptyStateFilter: React.FC<EmptyStateFilterProps> = ({
  filterCount,
  ...props
}) => (
  <EmptyState
    title="No matching transactions"
    subtitle={`You have ${filterCount} filter${filterCount > 1 ? 's' : ''} applied. Try adjusting your filters to see more results.`}
    actionLabel="Clear Filters"
    {...props}
  />
);

// ============================================
// EXPORTS
// ============================================

export default EmptyState;
