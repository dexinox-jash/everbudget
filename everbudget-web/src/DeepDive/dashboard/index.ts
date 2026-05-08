/**
 * ============================================
 * DASHBOARD MODULE - BARREL EXPORT
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Centralized exports for all dashboard components.
 */

// ============================================
// HOOKS
// ============================================

export {
  useAnimatedNumber,
  useSpringNumber,
  easeOutExpo,
  easeOutQuart,
  easeOutCubic,
  easeInOutCubic,
  linear,
  spring,
  splitNumberParts,
} from './useAnimatedNumber';

export type {
  AnimatedNumberOptions,
  AnimatedNumberReturn,
  SpringAnimationOptions,
} from './useAnimatedNumber';

// ============================================
// COMPONENTS
// ============================================

export { SparklineChart, MiniSparkline } from './SparklineChart';
export type { SparklineChartProps, MiniSparklineProps } from './SparklineChart';

export { HeroBalanceCard } from './HeroBalanceCard';
export type { HeroBalanceCardProps } from './HeroBalanceCard';

export { StatCard, IncomeCard, ExpenseCard, SavingsCard } from './StatCard';
export type { StatCardProps, StatCardType } from './StatCard';

export { QuickActionsFAB, DefaultQuickActionsFAB } from './QuickActionsFAB';
export type { QuickActionsFABProps, QuickAction } from './QuickActionsFAB';

export { Dashboard } from './Dashboard';
export type { DashboardProps, DashboardData, Transaction } from './Dashboard';
export { sampleDashboardData } from './Dashboard';

// ============================================
// DEFAULT EXPORT
// ============================================

export { default } from './Dashboard';
