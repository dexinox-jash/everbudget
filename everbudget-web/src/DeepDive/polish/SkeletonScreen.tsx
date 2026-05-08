/**
 * ============================================
 * SKELETON SCREEN - LOADING PLACEHOLDERS
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Layout-matching skeleton loaders with:
 * - Diagonal shimmer animation (1.5s)
 * - Glass-like appearance
 * - Multiple variants matching real components
 * - Cross-fade to real content
 * - Reduced motion support
 */

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from './useReducedMotion';

// ============================================
// TYPES
// ============================================

export type SkeletonVariant = 'hero' | 'stat' | 'list' | 'chart' | 'text' | 'circle' | 'card' | 'transaction';

export interface SkeletonScreenProps {
  /** Skeleton variant matching component type */
  variant: SkeletonVariant;
  /** Number of skeleton items to render */
  count?: number;
  /** Enable shimmer animation */
  animate?: boolean;
  /** Additional CSS class */
  className?: string;
  /** Custom width for text/circle variants */
  width?: string | number;
  /** Custom height */
  height?: string | number;
  /** Show as glass card container */
  asCard?: boolean;
  /** Stagger delay between items */
  staggerDelay?: number;
}

export interface SkeletonGroupProps {
  /** Children skeleton elements */
  children: React.ReactNode;
  /** Layout direction */
  direction?: 'row' | 'column';
  /** Gap between items */
  gap?: number;
  /** Additional CSS class */
  className?: string;
}

// ============================================
// CONFIGURATION
// ============================================

const SKELETON_CONFIG = {
  shimmer: {
    duration: '1.5s',
    gradient: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)',
  },
  background: 'rgba(255,255,255,0.04)',
  borderRadius: {
    card: '24px',
    text: '4px',
    circle: '50%',
  },
} as const;

// Variant-specific dimensions matching real components
const VARIANT_DIMENSIONS: Record<SkeletonVariant, { width: string; height: string }> = {
  hero: { width: '100%', height: '200px' },
  stat: { width: '100%', height: '140px' },
  list: { width: '100%', height: '80px' },
  chart: { width: '100%', height: '240px' },
  text: { width: '100%', height: '16px' },
  circle: { width: '48px', height: '48px' },
  card: { width: '100%', height: '160px' },
  transaction: { width: '100%', height: '88px' },
};

// ============================================
// UTILITY: Generate shimmer style
// ============================================

function useShimmerStyle(enabled: boolean): React.CSSProperties {
  const prefersReducedMotion = useReducedMotion();
  
  return useMemo(() => {
    if (!enabled || prefersReducedMotion) {
      return { background: SKELETON_CONFIG.background };
    }
    
    return {
      background: `${SKELETON_CONFIG.background}`,
      position: 'relative' as const,
      overflow: 'hidden' as const,
    };
  }, [enabled, prefersReducedMotion]);
}

// ============================================
// COMPONENT: ShimmerOverlay
// ============================================

interface ShimmerOverlayProps {
  enabled: boolean;
}

const ShimmerOverlay: React.FC<ShimmerOverlayProps> = ({ enabled }) => {
  const prefersReducedMotion = useReducedMotion();
  
  if (!enabled || prefersReducedMotion) return null;
  
  return (
    <motion.div
      className="skeleton-shimmer"
      style={{
        position: 'absolute',
        inset: 0,
        background: `linear-gradient(105deg, transparent 0%, transparent 40%, rgba(255,255,255,0.08) 50%, transparent 60%, transparent 100%)`,
        backgroundSize: '200% 100%',
      }}
      animate={{
        backgroundPosition: ['200% 0%', '-200% 0%'],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'linear',
      }}
    />
  );
};

// ============================================
// COMPONENT: BaseSkeleton
// ============================================

interface BaseSkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string;
  animate?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const BaseSkeleton: React.FC<BaseSkeletonProps> = ({
  width = '100%',
  height = '16px',
  borderRadius = '4px',
  animate = true,
  className = '',
  style = {},
}) => {
  const shimmerStyle = useShimmerStyle(animate);
  
  return (
    <div
      className={`skeleton-base ${className}`}
      style={{
        width,
        height,
        borderRadius,
        ...shimmerStyle,
        ...style,
      }}
      aria-hidden="true"
    >
      <ShimmerOverlay enabled={animate} />
    </div>
  );
};

// ============================================
// COMPONENT: SkeletonHero
// ============================================

const SkeletonHero: React.FC<{ animate?: boolean }> = ({ animate = true }) => {
  return (
    <div 
      className="glass-card skeleton-hero"
      style={{
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        minHeight: '200px',
      }}
      aria-hidden="true"
    >
      {/* Title area */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          <BaseSkeleton width="120px" height="14px" borderRadius="4px" animate={animate} />
          <BaseSkeleton width="200px" height="40px" borderRadius="8px" animate={animate} />
        </div>
        <BaseSkeleton width="48px" height="48px" borderRadius="50%" animate={animate} />
      </div>
      
      {/* Stats row */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(3, 1fr)', 
        gap: '16px',
        marginTop: 'auto',
      }}>
        {[1, 2, 3].map((i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <BaseSkeleton width="60%" height="12px" borderRadius="4px" animate={animate} />
            <BaseSkeleton width="80%" height="24px" borderRadius="6px" animate={animate} />
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================
// COMPONENT: SkeletonStat
// ============================================

const SkeletonStat: React.FC<{ animate?: boolean }> = ({ animate = true }) => {
  return (
    <div 
      className="glass-card skeleton-stat"
      style={{
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        minHeight: '140px',
      }}
      aria-hidden="true"
    >
      {/* Icon and label */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <BaseSkeleton width="40px" height="40px" borderRadius="50%" animate={animate} />
        <BaseSkeleton width="80px" height="14px" borderRadius="4px" animate={animate} />
      </div>
      
      {/* Value */}
      <BaseSkeleton width="70%" height="32px" borderRadius="8px" animate={animate} style={{ marginTop: '4px' }} />
      
      {/* Change indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: 'auto' }}>
        <BaseSkeleton width="50px" height="16px" borderRadius="4px" animate={animate} />
        <BaseSkeleton width="80px" height="12px" borderRadius="4px" animate={animate} />
      </div>
    </div>
  );
};

// ============================================
// COMPONENT: SkeletonList
// ============================================

const SkeletonList: React.FC<{ animate?: boolean }> = ({ animate = true }) => {
  return (
    <div 
      className="skeleton-list"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
      aria-hidden="true"
    >
      {/* List header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <BaseSkeleton width="120px" height="18px" borderRadius="4px" animate={animate} />
        <BaseSkeleton width="60px" height="14px" borderRadius="4px" animate={animate} />
      </div>
      
      {/* List items */}
      {[1, 2, 3, 4].map((i) => (
        <div 
          key={i}
          className="glass-card-subtle"
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <BaseSkeleton width="40px" height="40px" borderRadius="50%" animate={animate} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <BaseSkeleton width="60%" height="16px" borderRadius="4px" animate={animate} />
            <BaseSkeleton width="40%" height="12px" borderRadius="4px" animate={animate} />
          </div>
          <BaseSkeleton width="80px" height="20px" borderRadius="4px" animate={animate} />
        </div>
      ))}
    </div>
  );
};

// ============================================
// COMPONENT: SkeletonChart
// ============================================

const SkeletonChart: React.FC<{ animate?: boolean }> = ({ animate = true }) => {
  return (
    <div 
      className="glass-card skeleton-chart"
      style={{
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        minHeight: '240px',
      }}
      aria-hidden="true"
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <BaseSkeleton width="140px" height="18px" borderRadius="4px" animate={animate} />
        <BaseSkeleton width="80px" height="32px" borderRadius="8px" animate={animate} />
      </div>
      
      {/* Chart area */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        alignItems: 'flex-end', 
        gap: '8px',
        padding: '16px 0',
        minHeight: '140px',
      }}>
        {[40, 65, 45, 80, 55, 90, 70, 50, 75, 60, 85, 45].map((height, i) => (
          <BaseSkeleton
            key={i}
            width="100%"
            height={`${height}%`}
            borderRadius="4px 4px 0 0"
            animate={animate}
          />
        ))}
      </div>
      
      {/* X-axis labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <BaseSkeleton key={i} width="30px" height="10px" borderRadius="2px" animate={animate} />
        ))}
      </div>
    </div>
  );
};

// ============================================
// COMPONENT: SkeletonTransaction
// ============================================

const SkeletonTransaction: React.FC<{ animate?: boolean }> = ({ animate = true }) => {
  return (
    <div 
      className="glass-card skeleton-transaction"
      style={{
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        minHeight: '88px',
      }}
      aria-hidden="true"
    >
      {/* Category icon */}
      <BaseSkeleton width="48px" height="48px" borderRadius="50%" animate={animate} />
      
      {/* Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <BaseSkeleton width="50%" height="18px" borderRadius="4px" animate={animate} />
          <BaseSkeleton width="80px" height="22px" borderRadius="4px" animate={animate} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BaseSkeleton width="60px" height="20px" borderRadius="9999px" animate={animate} />
          <BaseSkeleton width="50px" height="12px" borderRadius="4px" animate={animate} />
        </div>
      </div>
    </div>
  );
};

// ============================================
// COMPONENT: SkeletonCard
// ============================================

const SkeletonCard: React.FC<{ animate?: boolean }> = ({ animate = true }) => {
  return (
    <div 
      className="glass-card skeleton-card"
      style={{
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        minHeight: '160px',
      }}
      aria-hidden="true"
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <BaseSkeleton width="120px" height="18px" borderRadius="4px" animate={animate} />
        <BaseSkeleton width="24px" height="24px" borderRadius="50%" animate={animate} />
      </div>
      
      {/* Content lines */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <BaseSkeleton width="100%" height="14px" borderRadius="4px" animate={animate} />
        <BaseSkeleton width="85%" height="14px" borderRadius="4px" animate={animate} />
        <BaseSkeleton width="60%" height="14px" borderRadius="4px" animate={animate} />
      </div>
      
      {/* Footer */}
      <div style={{ marginTop: 'auto', display: 'flex', gap: '8px' }}>
        <BaseSkeleton width="80px" height="32px" borderRadius="8px" animate={animate} />
        <BaseSkeleton width="80px" height="32px" borderRadius="8px" animate={animate} />
      </div>
    </div>
  );
};

// ============================================
// COMPONENT: SkeletonGroup
// ============================================

export const SkeletonGroup: React.FC<SkeletonGroupProps> = ({
  children,
  direction = 'column',
  gap = 16,
  className = '',
}) => {
  return (
    <div
      className={`skeleton-group ${className}`}
      style={{
        display: 'flex',
        flexDirection: direction,
        gap,
      }}
      aria-hidden="true"
    >
      {children}
    </div>
  );
};

// ============================================
// MAIN COMPONENT: SkeletonScreen
// ============================================

export const SkeletonScreen: React.FC<SkeletonScreenProps> = ({
  variant,
  count = 1,
  animate = true,
  className = '',
  width,
  height,
  asCard = false,
  staggerDelay = 0.05,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = animate && !prefersReducedMotion;
  
  // Generate array of items
  const items = useMemo(() => Array.from({ length: count }, (_, i) => i), [count]);
  
  // Render variant-specific skeleton
  const renderSkeleton = (index: number) => {
    const key = `skeleton-${variant}-${index}`;
    
    switch (variant) {
      case 'hero':
        return <SkeletonHero key={key} animate={shouldAnimate} />;
      case 'stat':
        return <SkeletonStat key={key} animate={shouldAnimate} />;
      case 'list':
        return <SkeletonList key={key} animate={shouldAnimate} />;
      case 'chart':
        return <SkeletonChart key={key} animate={shouldAnimate} />;
      case 'transaction':
        return <SkeletonTransaction key={key} animate={shouldAnimate} />;
      case 'card':
        return <SkeletonCard key={key} animate={shouldAnimate} />;
      case 'text':
        return (
          <BaseSkeleton
            key={key}
            width={width || '100%'}
            height={height || '16px'}
            borderRadius="4px"
            animate={shouldAnimate}
          />
        );
      case 'circle':
        return (
          <BaseSkeleton
            key={key}
            width={width || '48px'}
            height={height || '48px'}
            borderRadius="50%"
            animate={shouldAnimate}
          />
        );
      default:
        return <BaseSkeleton key={key} animate={shouldAnimate} />;
    }
  };
  
  // Wrap in card if requested
  const content = (
    <motion.div
      className={`skeleton-screen skeleton-${variant} ${className}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: variant === 'list' || variant === 'transaction' ? '12px' : '16px',
        width: '100%',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      aria-busy="true"
      aria-label="Loading content"
    >
      <AnimatePresence mode="popLayout">
        {items.map((index) => (
          <motion.div
            key={`skeleton-wrapper-${index}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{
              duration: 0.3,
              delay: index * staggerDelay,
            }}
          >
            {renderSkeleton(index)}
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
  
  if (asCard) {
    return (
      <div className="glass-card" style={{ padding: '20px' }}>
        {content}
      </div>
    );
  }
  
  return content;
};

// ============================================
// COMPONENT: SkeletonFadeTransition
// ============================================

interface SkeletonFadeTransitionProps {
  /** Whether content is loading */
  loading: boolean;
  /** Skeleton to show while loading */
  skeleton: React.ReactNode;
  /** Content to show when loaded */
  children: React.ReactNode;
  /** Minimum loading time (ms) to prevent flash */
  minDuration?: number;
}

export const SkeletonFadeTransition: React.FC<SkeletonFadeTransitionProps> = ({
  loading,
  skeleton,
  children,
  minDuration = 0,
}) => {
  const [showContent, setShowContent] = React.useState(!loading);
  const startTimeRef = React.useRef<number>(Date.now());
  
  React.useEffect(() => {
    if (!loading) {
      const elapsed = Date.now() - startTimeRef.current;
      const remaining = Math.max(0, minDuration - elapsed);
      
      const timer = setTimeout(() => {
        setShowContent(true);
      }, remaining);
      
      return () => clearTimeout(timer);
    } else {
      startTimeRef.current = Date.now();
      setShowContent(false);
    }
  }, [loading, minDuration]);
  
  return (
    <div style={{ position: 'relative' }}>
      <AnimatePresence mode="wait">
        {!showContent ? (
          <motion.div
            key="skeleton"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {skeleton}
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ============================================
// EXPORTS
// ============================================

export default SkeletonScreen;
