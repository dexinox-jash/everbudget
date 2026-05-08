/**
 * ============================================
 * HERO BALANCE CARD COMPONENT
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * The dashboard centerpiece featuring:
 * - Animated mesh gradient background (3 colors, 20s loop)
 * - Count-up balance animation
 * - Sparkline trend visualization
 * - Show/hide toggle with blur effect
 * - 3D tilt on mousemove (premium interaction)
 */

import React, { useState, useRef, useCallback } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { SparklineChart } from './SparklineChart';
import { useAnimatedNumber, easeOutExpo } from './useAnimatedNumber';
import { colors, glass, typography, spacing, borderRadius, shadows } from '../design-system/tokens';

// ============================================
// TYPES
// ============================================

export interface HeroBalanceCardProps {
  /** Current balance amount */
  balance: number;
  /** Currency symbol/code */
  currency?: string;
  /** Currency display position */
  currencyPosition?: 'prefix' | 'suffix';
  /** Sparkline data (last 7 days) */
  sparklineData: number[];
  /** Initial visibility state */
  defaultVisible?: boolean;
  /** Callback when visibility toggles */
  onToggleVisibility?: (isVisible: boolean) => void;
  /** Card title (e.g., "Total Balance") */
  title?: string;
  /** Subtitle (e.g., "Last updated...") */
  subtitle?: string;
  /** Change percentage */
  changePercent?: number;
  /** Additional CSS class */
  className?: string;
  /** Disable 3D tilt effect */
  disableTilt?: boolean;
  /** Account name/label */
  accountName?: string;
}

// ============================================
// EYE ICON COMPONENT (Morphing)
// ============================================

interface EyeIconProps {
  isVisible: boolean;
  onClick: () => void;
}

function EyeIcon({ isVisible, onClick }: EyeIconProps) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      className="eye-toggle"
      aria-label={isVisible ? 'Hide balance' : 'Show balance'}
      style={{
        background: 'rgba(255, 255, 255, 0.08)',
        backdropFilter: 'blur(16px)',
        border: `1px solid ${colors.glass.border}`,
        borderRadius: '12px',
        padding: '10px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.3s ease',
      }}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ color: colors.text.primary }}
      >
        <AnimatePresence mode="wait">
          {isVisible ? (
            <motion.g
              key="eye-open"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
            >
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </motion.g>
          ) : (
            <motion.g
              key="eye-closed"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
            >
              <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
              <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7c.78 0 1.53-.09 2.24-.26" />
              <path d="M2 2l20 20" />
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
    </motion.button>
  );
}

// ============================================
// MESH GRADIENT BACKGROUND
// ============================================

function MeshGradientBackground() {
  return (
    <div
      className="mesh-gradient-bg"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        borderRadius: 'inherit',
        zIndex: 0,
      }}
    >
      {/* Animated gradient orbs */}
      <motion.div
        className="gradient-orb orb-1"
        animate={{
          x: ['0%', '30%', '0%'],
          y: ['0%', '20%', '0%'],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'linear',
        }}
        style={{
          position: 'absolute',
          width: '60%',
          height: '60%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${colors.primary.cyan}30 0%, transparent 70%)`,
          top: '-10%',
          left: '-10%',
          filter: 'blur(40px)',
          willChange: 'transform',
        }}
      />
      <motion.div
        className="gradient-orb orb-2"
        animate={{
          x: ['0%', '-20%', '0%'],
          y: ['0%', '30%', '0%'],
          scale: [1, 1.3, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'linear',
          delay: 5,
        }}
        style={{
          position: 'absolute',
          width: '50%',
          height: '50%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${colors.spending.rose}25 0%, transparent 70%)`,
          top: '20%',
          right: '-10%',
          filter: 'blur(50px)',
          willChange: 'transform',
        }}
      />
      <motion.div
        className="gradient-orb orb-3"
        animate={{
          x: ['0%', '25%', '0%'],
          y: ['0%', '-25%', '0%'],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'linear',
          delay: 10,
        }}
        style={{
          position: 'absolute',
          width: '55%',
          height: '55%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${colors.income.mint}20 0%, transparent 70%)`,
          bottom: '-5%',
          left: '20%',
          filter: 'blur(45px)',
          willChange: 'transform',
        }}
      />

      {/* Noise texture overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.03,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}

// ============================================
// BALANCE DISPLAY COMPONENT
// ============================================

interface BalanceDisplayProps {
  value: number;
  currency: string;
  currencyPosition: 'prefix' | 'suffix';
  isVisible: boolean;
  decimals?: number;
}

function BalanceDisplay({
  value,
  currency,
  currencyPosition,
  isVisible,
  decimals = 2,
}: BalanceDisplayProps) {
  const { displayValue } = useAnimatedNumber({
    value,
    duration: 1.5,
    ease: easeOutExpo,
    decimals,
    prefix: currencyPosition === 'prefix' ? currency : '',
    suffix: currencyPosition === 'suffix' ? currency : '',
    startOnMount: true,
  });

  // Split value for styling
  const formatForDisplay = (val: number) => {
    const formatted = val.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    const [integer, decimal] = formatted.split('.');
    return { integer, decimal: decimal ? `.${decimal}` : '' };
  };

  const { integer, decimal } = formatForDisplay(value);

  return (
    <div
      className="balance-display"
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        fontFamily: "'SF Mono', 'SFMono-Regular', ui-monospace, monospace",
        fontSize: 'clamp(3rem, 10vw, 5rem)',
        fontWeight: 600,
        lineHeight: 1.1,
        letterSpacing: '-0.03em',
        color: colors.text.primary,
      }}
    >
      {/* Currency symbol (superscript) */}
      {currencyPosition === 'prefix' && (
        <span
          style={{
            fontSize: '0.35em',
            fontWeight: 500,
            marginRight: '0.1em',
            marginTop: '-0.5em',
            opacity: 0.8,
          }}
        >
          {currency}
        </span>
      )}

      {/* Main number with blur effect when hidden */}
      <motion.span
        className="balance-amount"
        animate={{
          filter: isVisible ? 'blur(0px)' : 'blur(8px)',
          opacity: isVisible ? 1 : 0.5,
        }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        style={{ display: 'flex', alignItems: 'baseline' }}
      >
        {/* Integer part */}
        <span>{integer}</span>

        {/* Decimal part (smaller, muted) */}
        <span
          style={{
            fontSize: '0.5em',
            opacity: 0.6,
            fontWeight: 500,
          }}
        >
          {decimal}
        </span>
      </motion.span>

      {/* Currency suffix */}
      {currencyPosition === 'suffix' && (
        <span
          style={{
            fontSize: '0.35em',
            fontWeight: 500,
            marginLeft: '0.1em',
            marginTop: '-0.5em',
            opacity: 0.8,
          }}
        >
          {currency}
        </span>
      )}

      {/* Hidden indicator */}
      <AnimatePresence>
        {!isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.3em',
              color: colors.text.tertiary,
              letterSpacing: '0.2em',
            }}
          >
            ••••••
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================
// MAIN COMPONENT
// ============================================

export function HeroBalanceCard({
  balance,
  currency = '$',
  currencyPosition = 'prefix',
  sparklineData,
  defaultVisible = true,
  onToggleVisibility,
  title = 'Total Balance',
  subtitle,
  changePercent,
  className = '',
  disableTilt = false,
  accountName,
}: HeroBalanceCardProps) {
  const [isVisible, setIsVisible] = useState(defaultVisible);
  const cardRef = useRef<HTMLDivElement>(null);

  // 3D tilt motion values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth spring physics for tilt
  const springConfig = { stiffness: 150, damping: 20 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), springConfig);

  // Handle mouse move for 3D tilt
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (disableTilt || !cardRef.current) return;

      const rect = cardRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      mouseX.set((e.clientX - centerX) / rect.width);
      mouseY.set((e.clientY - centerY) / rect.height);
    },
    [disableTilt, mouseX, mouseY]
  );

  // Reset tilt on mouse leave
  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
  }, [mouseX, mouseY]);

  // Toggle visibility
  const toggleVisibility = useCallback(() => {
    const newValue = !isVisible;
    setIsVisible(newValue);
    onToggleVisibility?.(newValue);
  }, [isVisible, onToggleVisibility]);

  // Determine trend
  const trend: 'up' | 'down' | 'neutral' =
    changePercent && changePercent > 0
      ? 'up'
      : changePercent && changePercent < 0
      ? 'down'
      : 'neutral';

  const trendColor =
    trend === 'up' ? colors.income.mint : trend === 'down' ? colors.spending.coral : colors.text.secondary;

  return (
    <motion.div
      ref={cardRef}
      className={`hero-balance-card ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{
        width: '100%',
        minHeight: 'clamp(280px, 40vh, 320px)',
        position: 'relative',
        borderRadius: borderRadius.card,
        overflow: 'hidden',
        transformStyle: 'preserve-3d',
        perspective: 1000,
        rotateX: disableTilt ? 0 : rotateX,
        rotateY: disableTilt ? 0 : rotateY,
        willChange: 'transform',
      }}
    >
      {/* Glass card base */}
      <div
        className="glass-card-strong"
        style={{
          position: 'absolute',
          inset: 0,
          background: glass.cardStrong.background,
          backdropFilter: glass.cardStrong.backdropFilter,
          border: glass.cardStrong.border,
          borderRadius: 'inherit',
          boxShadow: glass.cardStrong.boxShadow,
          zIndex: 1,
        }}
      />

      {/* Animated mesh gradient background */}
      <MeshGradientBackground />

      {/* Content container */}
      <div
        className="hero-content"
        style={{
          position: 'relative',
          zIndex: 2,
          padding: spacing['6'],
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          minHeight: 'inherit',
        }}
      >
        {/* Header */}
        <div
          className="hero-header"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: spacing['6'],
          }}
        >
          <div>
            <h2
              style={{
                fontSize: typography.h3.size,
                fontWeight: 500,
                color: colors.text.secondary,
                margin: 0,
                marginBottom: spacing['1'],
              }}
            >
              {title}
            </h2>
            {accountName && (
              <span
                style={{
                  fontSize: typography.small.size,
                  color: colors.text.tertiary,
                }}
              >
                {accountName}
              </span>
            )}
          </div>
          <EyeIcon isVisible={isVisible} onClick={toggleVisibility} />
        </div>

        {/* Balance */}
        <div
          className="hero-balance"
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: spacing['4'],
          }}
        >
          <BalanceDisplay
            value={balance}
            currency={currency}
            currencyPosition={currencyPosition}
            isVisible={isVisible}
          />

          {/* Change indicator */}
          {changePercent !== undefined && (
            <motion.div
              className="change-indicator"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.3 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: spacing['2'],
                marginTop: spacing['3'],
                padding: `${spacing['2']} ${spacing['4']}`,
                background: 'rgba(255, 255, 255, 0.04)',
                borderRadius: borderRadius.pill,
                border: `1px solid ${colors.glass.border}`,
              }}
            >
              <span
                style={{
                  color: trendColor,
                  fontSize: typography.small.size,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: spacing['1'],
                }}
              >
                {trend === 'up' && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M7 14l5-5 5 5" />
                  </svg>
                )}
                {trend === 'down' && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M7 10l5 5 5-5" />
                  </svg>
                )}
                {Math.abs(changePercent).toFixed(2)}%
              </span>
              <span style={{ color: colors.text.tertiary, fontSize: typography.xs.size }}>
                vs last week
              </span>
            </motion.div>
          )}
        </div>

        {/* Sparkline */}
        <div
          className="hero-sparkline"
          style={{
            marginTop: 'auto',
            paddingTop: spacing['4'],
            borderTop: `1px solid ${colors.glass.border}`,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: spacing['2'],
            }}
          >
            <span style={{ fontSize: typography.xs.size, color: colors.text.tertiary }}>
              7-Day Trend
            </span>
            {subtitle && (
              <span style={{ fontSize: typography.xs.size, color: colors.text.tertiary }}>
                {subtitle}
              </span>
            )}
          </div>
          <SparklineChart
            data={sparklineData}
            height={50}
            gradientStart={colors.primary.cyan}
            gradientEnd="transparent"
            animated={true}
            animationDuration={2}
            strokeWidth={2.5}
            showArea={true}
            areaOpacity={0.15}
            smooth={true}
          />
        </div>
      </div>
    </motion.div>
  );
}

// ============================================
// EXPORTS
// ============================================

export default HeroBalanceCard;
