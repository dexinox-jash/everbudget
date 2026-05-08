/**
 * ============================================
 * PULL TO REFRESH - LIQUID ANIMATION
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Pull-to-refresh component with:
 * - Liquid blob animation (not spinner)
 * - Progress-based visual feedback
 * - Spring release animation
 * - Haptic feedback at threshold
 * - Accessibility support
 */

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { motion, useMotionValue, useTransform, useSpring, AnimatePresence } from 'framer-motion';

// ============================================
// TYPES
// ============================================

export interface PullToRefreshProps {
  /** Callback when refresh is triggered */
  onRefresh: () => Promise<void>;
  /** Child content */
  children: React.ReactNode;
  /** Pull threshold in pixels (default: 120) */
  threshold?: number;
  /** Maximum pull distance (default: 200) */
  maxPullDistance?: number;
  /** Refresh indicator height (default: 80) */
  indicatorHeight?: number;
  /** Disable pull-to-refresh */
  disabled?: boolean;
  /** Reduced motion preference */
  reducedMotion?: boolean;
  /** Custom loading text */
  loadingText?: string;
  /** Custom pull text */
  pullText?: string;
  /** Custom release text */
  releaseText?: string;
  /** Additional CSS class */
  className?: string;
}

type RefreshState = 'idle' | 'pulling' | 'threshold' | 'refreshing' | 'completing';

// ============================================
// CONFIGURATION
// ============================================

const DEFAULT_CONFIG = {
  threshold: 120,
  maxPullDistance: 200,
  indicatorHeight: 80,
  spring: {
    stiffness: 400,
    damping: 30,
    mass: 0.8,
  },
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Trigger haptic feedback
 */
function triggerHaptic(type: 'light' | 'medium' | 'heavy' = 'light'): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    const patterns: Record<string, number | number[]> = {
      light: 10,
      medium: 20,
      heavy: [10, 50, 10],
    };
    navigator.vibrate(patterns[type]);
  }
}

/**
 * Easing function for liquid effect
 */
function liquidEasing(t: number): number {
  return t < 0.5 
    ? 4 * t * t * t 
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// ============================================
// LIQUID BLOB COMPONENT
// ============================================

interface LiquidBlobProps {
  progress: number;
  state: RefreshState;
  reducedMotion?: boolean;
}

const LiquidBlob: React.FC<LiquidBlobProps> = ({ progress, state, reducedMotion }) => {
  // Calculate blob parameters based on progress
  const normalizedProgress = Math.min(progress, 1);
  const isThreshold = state === 'threshold' || state === 'refreshing';
  
  // Blob shape morphing
  const blobScale = 0.5 + normalizedProgress * 0.5;
  const blobStretch = 1 + normalizedProgress * 0.3;
  
  // Color transition
  const baseColor = isThreshold ? '#00F5FF' : '#0080FF';
  const glowIntensity = isThreshold ? 0.6 : 0.3;

  if (reducedMotion) {
    return (
      <div
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${baseColor} 0%, #0080FF 100%)`,
          opacity: normalizedProgress,
        }}
      />
    );
  }

  return (
    <motion.div
      style={{
        position: 'relative',
        width: '60px',
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      animate={{
        scale: state === 'refreshing' ? [1, 1.1, 1] : blobScale,
      }}
      transition={{
        scale: state === 'refreshing' 
          ? { repeat: Infinity, duration: 1, ease: 'easeInOut' }
          : { type: 'spring', stiffness: 400, damping: 25 },
      }}
    >
      {/* Main blob */}
      <motion.div
        style={{
          position: 'absolute',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${baseColor} 0%, #0080FF 100%)`,
          boxShadow: `0 0 ${20 + normalizedProgress * 20}px ${baseColor}${Math.floor(glowIntensity * 255).toString(16).padStart(2, '0')}`,
        }}
        animate={{
          scaleY: blobStretch,
          scaleX: 2 - blobStretch,
          rotate: state === 'refreshing' ? 360 : normalizedProgress * 180,
        }}
        transition={{
          rotate: state === 'refreshing' 
            ? { repeat: Infinity, duration: 2, ease: 'linear' }
            : { type: 'spring', stiffness: 300, damping: 20 },
          scaleY: { type: 'spring', stiffness: 400, damping: 25 },
          scaleX: { type: 'spring', stiffness: 400, damping: 25 },
        }}
      />
      
      {/* Secondary blob for liquid effect */}
      <motion.div
        style={{
          position: 'absolute',
          width: '24px',
          height: '24px',
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${baseColor}80 0%, #0080FF80 100%)`,
        }}
        animate={{
          x: Math.sin(normalizedProgress * Math.PI * 2) * 15,
          y: Math.cos(normalizedProgress * Math.PI * 2) * 10,
          scale: 0.5 + normalizedProgress * 0.5,
        }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 20,
        }}
      />
      
      {/* Tertiary blob */}
      <motion.div
        style={{
          position: 'absolute',
          width: '16px',
          height: '16px',
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${baseColor}60 0%, #0080FF60 100%)`,
        }}
        animate={{
          x: Math.cos(normalizedProgress * Math.PI * 2) * -12,
          y: Math.sin(normalizedProgress * Math.PI * 2) * -8,
          scale: 0.3 + normalizedProgress * 0.4,
        }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 20,
        }}
      />

      {/* Ripple rings */}
      {state === 'refreshing' && (
        <>
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              style={{
                position: 'absolute',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: `2px solid ${baseColor}`,
              }}
              initial={{ scale: 1, opacity: 0.8 }}
              animate={{ 
                scale: 2 + i * 0.5, 
                opacity: 0,
              }}
              transition={{
                repeat: Infinity,
                duration: 1.5,
                delay: i * 0.3,
                ease: 'easeOut',
              }}
            />
          ))}
        </>
      )}
    </motion.div>
  );
};

// ============================================
// PROGRESS INDICATOR
// ============================================

interface ProgressIndicatorProps {
  progress: number;
  state: RefreshState;
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ progress, state }) => {
  const normalizedProgress = Math.min(progress, 1);
  
  return (
    <div
      style={{
        position: 'absolute',
        bottom: '8px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      {/* Progress bar */}
      <div
        style={{
          width: '80px',
          height: '3px',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '9999px',
          overflow: 'hidden',
        }}
      >
        <motion.div
          style={{
            height: '100%',
            background: state === 'threshold' || state === 'refreshing' 
              ? 'linear-gradient(90deg, #00F5FF, #0080FF)' 
              : 'rgba(255, 255, 255, 0.3)',
            borderRadius: '9999px',
          }}
          animate={{ width: `${normalizedProgress * 100}%` }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        />
      </div>
    </div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================

export const PullToRefresh: React.FC<PullToRefreshProps> = ({
  onRefresh,
  children,
  threshold = DEFAULT_CONFIG.threshold,
  maxPullDistance = DEFAULT_CONFIG.maxPullDistance,
  indicatorHeight = DEFAULT_CONFIG.indicatorHeight,
  disabled = false,
  reducedMotion = false,
  loadingText = 'Refreshing...',
  pullText = 'Pull to refresh',
  releaseText = 'Release to refresh',
  className = '',
}) => {
  const [state, setState] = useState<RefreshState>('idle');
  const containerRef = useRef<HTMLDivElement>(null);
  const startYRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const thresholdTriggeredRef = useRef<boolean>(false);

  // Motion values
  const pullDistance = useMotionValue(0);
  const springPull = useSpring(pullDistance, DEFAULT_CONFIG.spring);
  
  // Transform for progress (0-1)
  const progress = useTransform(springPull, [0, threshold], [0, 1]);
  const [progressValue, setProgressValue] = useState(0);

  // Update progress value for rendering
  useEffect(() => {
    const unsubscribe = progress.on('change', (v) => setProgressValue(v));
    return () => unsubscribe();
  }, [progress]);

  // Handle touch start
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (disabled || state === 'refreshing') return;
    
    // Only start if at top of scroll
    const scrollTop = containerRef.current?.scrollTop ?? 0;
    if (scrollTop > 0) return;

    startYRef.current = e.touches[0].clientY;
    isDraggingRef.current = true;
    thresholdTriggeredRef.current = false;
  }, [disabled, state]);

  // Handle touch move
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDraggingRef.current || disabled || state === 'refreshing') return;

    const currentY = e.touches[0].clientY;
    const deltaY = currentY - startYRef.current;

    // Only pull down
    if (deltaY < 0) {
      pullDistance.set(0);
      return;
    }

    // Apply resistance
    const resistance = 0.6;
    const pulled = Math.min(deltaY * resistance, maxPullDistance);
    pullDistance.set(pulled);

    // Update state
    if (pulled >= threshold) {
      setState('threshold');
      if (!thresholdTriggeredRef.current) {
        thresholdTriggeredRef.current = true;
        if (!reducedMotion) {
          triggerHaptic('light');
        }
      }
    } else if (pulled > 10) {
      setState('pulling');
    } else {
      setState('idle');
    }

    // Prevent default to stop scroll
    if (pulled > 0 && containerRef.current?.scrollTop === 0) {
      e.preventDefault();
    }
  }, [disabled, state, threshold, maxPullDistance, pullDistance, reducedMotion]);

  // Handle touch end
  const handleTouchEnd = useCallback(async () => {
    if (!isDraggingRef.current || disabled) return;

    isDraggingRef.current = false;

    const currentPull = pullDistance.get();

    if (currentPull >= threshold && state !== 'refreshing') {
      // Trigger refresh
      setState('refreshing');
      pullDistance.set(threshold * 0.8);
      
      if (!reducedMotion) {
        triggerHaptic('medium');
      }

      try {
        await onRefresh();
      } finally {
        // Complete animation
        setState('completing');
        pullDistance.set(0);
        
        setTimeout(() => {
          setState('idle');
        }, 300);
      }
    } else {
      // Spring back
      setState('idle');
      pullDistance.set(0);
    }
  }, [disabled, threshold, state, pullDistance, onRefresh, reducedMotion]);

  // Handle mouse events (for desktop testing)
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (disabled || state === 'refreshing') return;
    
    const scrollTop = containerRef.current?.scrollTop ?? 0;
    if (scrollTop > 0) return;

    startYRef.current = e.clientY;
    isDraggingRef.current = true;
    thresholdTriggeredRef.current = false;
  }, [disabled, state]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDraggingRef.current || disabled || state === 'refreshing') return;

    const deltaY = e.clientY - startYRef.current;
    if (deltaY < 0) {
      pullDistance.set(0);
      return;
    }

    const resistance = 0.6;
    const pulled = Math.min(deltaY * resistance, maxPullDistance);
    pullDistance.set(pulled);

    if (pulled >= threshold) {
      setState('threshold');
      if (!thresholdTriggeredRef.current) {
        thresholdTriggeredRef.current = true;
        if (!reducedMotion) {
          triggerHaptic('light');
        }
      }
    } else if (pulled > 10) {
      setState('pulling');
    } else {
      setState('idle');
    }
  }, [disabled, state, threshold, maxPullDistance, pullDistance, reducedMotion]);

  const handleMouseUp = useCallback(() => {
    handleTouchEnd();
  }, [handleTouchEnd]);

  // Global mouse up handler
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDraggingRef.current) {
        handleTouchEnd();
      }
    };

    document.addEventListener('mouseup', handleGlobalMouseUp);
    return () => document.removeEventListener('mouseup', handleGlobalMouseUp);
  }, [handleTouchEnd]);

  // Get status text
  const getStatusText = () => {
    switch (state) {
      case 'refreshing':
        return loadingText;
      case 'threshold':
        return releaseText;
      case 'pulling':
        return pullText;
      default:
        return '';
    }
  };

  return (
    <div
      ref={containerRef}
      className={`pull-to-refresh ${className}`}
      style={{
        position: 'relative',
        overflow: 'auto',
        height: '100%',
        touchAction: disabled ? 'auto' : 'pan-y pinch-zoom',
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Refresh indicator */}
      <motion.div
        className="refresh-indicator"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: springPull,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: '16px',
          zIndex: 10,
          pointerEvents: 'none',
        }}
      >
        <AnimatePresence mode="wait">
          {(state !== 'idle' || progressValue > 0.1) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              {/* Liquid blob animation */}
              <LiquidBlob 
                progress={progressValue} 
                state={state} 
                reducedMotion={reducedMotion}
              />
              
              {/* Status text */}
              <motion.span
                style={{
                  fontSize: '12px',
                  fontWeight: 500,
                  color: state === 'threshold' || state === 'refreshing' 
                    ? '#00F5FF' 
                    : 'rgba(255, 255, 255, 0.48)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
                animate={{
                  opacity: progressValue > 0.3 ? 1 : 0,
                  y: progressValue > 0.3 ? 0 : 10,
                }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              >
                {getStatusText()}
              </motion.span>

              {/* Progress indicator */}
              <ProgressIndicator progress={progressValue} state={state} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Content wrapper with offset */}
      <motion.div
        className="pull-to-refresh-content"
        style={{
          y: springPull,
          minHeight: '100%',
        }}
      >
        {children}
      </motion.div>

      {/* Accessibility announcement */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {state === 'refreshing' && loadingText}
      </div>
    </div>
  );
};

// ============================================
// EXPORTS
// ============================================

export default PullToRefresh;
