/**
 * ============================================
 * STAT CARD COMPONENT
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Glass-effect stat cards featuring:
 * - Income/Expense color coding
 * - Trend indicators with arrows
 * - Mini sparkline visualization
 * - Gradient backgrounds by type
 */

import React from 'react';
import { motion } from 'framer-motion';
import { MiniSparkline } from './SparklineChart';
import { useAnimatedNumber, easeOutExpo } from './useAnimatedNumber';
import { colors, glass, typography, spacing, borderRadius } from '../design-system/tokens';

// ============================================
// TYPES
// ============================================

export type StatCardType = 'income' | 'expense' | 'savings' | 'neutral';

export interface StatCardProps {
  /** Card title */
  title: string;
  /** Current value */
  value: number;
  /** Currency symbol */
  currency?: string;
  /** Card type (determines colors) */
  type?: StatCardType;
  /** Trend direction */
  trend?: 'up' | 'down' | 'neutral';
  /** Trend percentage value */
  trendValue?: number;
  /** Sparkline data for mini chart */
  sparklineData?: number[];
  /** Additional CSS class */
  className?: string;
  /** Click handler */
  onClick?: () => void;
  /** Icon component or element */
  icon?: React.ReactNode;
  /** Subtitle text */
  subtitle?: string;
  /** Animation delay */
  animationDelay?: number;
}

// ============================================
// TYPE CONFIGURATIONS
// ============================================

interface TypeConfig {
  gradient: string;
  iconColor: string;
  glowColor: string;
  trendUpGood: boolean;
}

const typeConfigs: Record<StatCardType, TypeConfig> = {
  income: {
    gradient: `linear-gradient(135deg, ${colors.income.mint}20 0%, ${colors.income.lime}10 100%)`,
    iconColor: colors.income.mint,
    glowColor: `0 0 20px ${colors.income.mint}30`,
    trendUpGood: true,
  },
  expense: {
    gradient: `linear-gradient(135deg, ${colors.spending.coral}20 0%, ${colors.spending.rose}10 100%)`,
    iconColor: colors.spending.coral,
    glowColor: `0 0 20px ${colors.spending.coral}30`,
    trendUpGood: false,
  },
  savings: {
    gradient: `linear-gradient(135deg, ${colors.primary.cyan}15 0%, ${colors.primary.blue}10 100%)`,
    iconColor: colors.primary.cyan,
    glowColor: `0 0 20px ${colors.primary.cyan}30`,
    trendUpGood: true,
  },
  neutral: {
    gradient: `linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)`,
    iconColor: colors.text.secondary,
    glowColor: 'none',
    trendUpGood: true,
  },
};

// ============================================
// ICON COMPONENTS
// ============================================

function TrendIcon({ trend, color }: { trend: 'up' | 'down' | 'neutral'; color: string }) {
  if (trend === 'neutral') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    );
  }

  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {trend === 'up' ? <path d="M7 14l5-5 5 5" /> : <path d="M7 10l5 5 5-5" />}
    </svg>
  );
}

function DefaultIcon({ type }: { type: StatCardType }) {
  const iconPaths: Record<StatCardType, string> = {
    income: 'M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
    expense: 'M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
    savings: 'M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
    neutral: 'M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
  };

  const iconColors: Record<StatCardType, string> = {
    income: colors.income.mint,
    expense: colors.spending.coral,
    savings: colors.primary.cyan,
    neutral: colors.text.secondary,
  };

  // Different icons for each type
  const getIcon = () => {
    switch (type) {
      case 'income':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={iconColors[type]} strokeWidth="2">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        );
      case 'expense':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={iconColors[type]} strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M16 8h-6a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h6M12 12h.01" />
          </svg>
        );
      case 'savings':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={iconColors[type]} strokeWidth="2">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        );
      default:
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={iconColors[type]} strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
        );
    }
  };

  return (
    <div
      style={{
        width: '40px',
        height: '40px',
        borderRadius: borderRadius.lg,
        background: `${iconColors[type]}15`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {getIcon()}
    </div>
  );
}

// ============================================
// MAIN COMPONENT
// ============================================

export function StatCard({
  title,
  value,
  currency = '$',
  type = 'neutral',
  trend = 'neutral',
  trendValue,
  sparklineData,
  className = '',
  onClick,
  icon,
  subtitle,
  animationDelay = 0,
}: StatCardProps) {
  const config = typeConfigs[type];

  // Animated number
  const { displayValue } = useAnimatedNumber({
    value,
    duration: 1.2,
    ease: easeOutExpo,
    decimals: 0,
    prefix: currency,
    delay: animationDelay,
    startOnMount: true,
  });

  // Determine if trend is good
  const isTrendGood =
    trend === 'neutral' ? true : trend === 'up' ? config.trendUpGood : !config.trendUpGood;

  const trendColor = isTrendGood ? colors.income.mint : colors.spending.coral;

  return (
    <motion.div
      className={`stat-card ${className}`}
      onClick={onClick}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay: animationDelay,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{
        scale: 1.02,
        boxShadow: config.glowColor,
      }}
      whileTap={{ scale: 0.98 }}
      style={{
        position: 'relative',
        background: glass.card.background,
        backdropFilter: glass.card.backdropFilter,
        border: glass.card.border,
        borderRadius: borderRadius.card,
        boxShadow: glass.card.boxShadow,
        padding: spacing['5'],
        cursor: onClick ? 'pointer' : 'default',
        overflow: 'hidden',
        willChange: 'transform',
      }}
    >
      {/* Gradient overlay based on type */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: config.gradient,
          borderRadius: 'inherit',
          pointerEvents: 'none',
        }}
      />

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header with icon and title */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: spacing['4'],
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing['3'] }}>
            {icon || <DefaultIcon type={type} />}
            <div>
              <h3
                style={{
                  fontSize: typography.small.size,
                  fontWeight: 500,
                  color: colors.text.secondary,
                  margin: 0,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {title}
              </h3>
              {subtitle && (
                <span
                  style={{
                    fontSize: typography.xs.size,
                    color: colors.text.tertiary,
                    marginTop: spacing['0.5'],
                  }}
                >
                  {subtitle}
                </span>
              )}
            </div>
          </div>

          {/* Trend indicator */}
          {trendValue !== undefined && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: animationDelay + 0.3, duration: 0.3 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: spacing['1'],
                padding: `${spacing['1']} ${spacing['2']}`,
                background: isTrendGood ? `${colors.income.mint}15` : `${colors.spending.coral}15`,
                borderRadius: borderRadius.md,
              }}
            >
              <TrendIcon trend={trend} color={trendColor} />
              <span
                style={{
                  fontSize: typography.xs.size,
                  fontWeight: 600,
                  color: trendColor,
                }}
              >
                {Math.abs(trendValue).toFixed(1)}%
              </span>
            </motion.div>
          )}
        </div>

        {/* Value */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: animationDelay + 0.2, duration: 0.4 }}
          style={{
            fontFamily: "'SF Mono', 'SFMono-Regular', ui-monospace, monospace",
            fontSize: typography.h1.size,
            fontWeight: 600,
            color: colors.text.primary,
            letterSpacing: '-0.02em',
            marginBottom: sparklineData ? spacing['3'] : 0,
          }}
        >
          {displayValue}
        </motion.div>

        {/* Mini sparkline */}
        {sparklineData && sparklineData.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: animationDelay + 0.4, duration: 0.5 }}
            style={{ marginTop: spacing['2'] }}
          >
            <MiniSparkline
              data={sparklineData}
              color={config.iconColor}
              height={28}
              animated={true}
              trend={trend}
            />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

// ============================================
// PRESET COMPONENTS
// ============================================

export function IncomeCard(props: Omit<StatCardProps, 'type'>) {
  return <StatCard {...props} type="income" />;
}

export function ExpenseCard(props: Omit<StatCardProps, 'type'>) {
  return <StatCard {...props} type="expense" />;
}

export function SavingsCard(props: Omit<StatCardProps, 'type'>) {
  return <StatCard {...props} type="savings" />;
}

// ============================================
// EXPORTS
// ============================================

export default StatCard;
