/**
 * ============================================
 * TRANSACTIONS MODULE - EXPORTS
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Complete transaction management interface with:
 * - TimelineView: Vertical "time river" layout
 * - DropletCard: Swipeable transaction cards
 * - PullToRefresh: Liquid loading animation
 * - EmptyState: Water ripples illustration
 * - useSwipeGesture: Swipe detection hook
 */

// ============================================
// COMPONENTS
// ============================================

export { TimelineView, VirtualizedTimelineView } from './TimelineView';
export type { TimelineViewProps, VirtualizedTimelineViewProps } from './TimelineView';

export { DropletCard, DropletCardList } from './DropletCard';
export type { Transaction, DropletCardProps, DropletCardListProps } from './DropletCard';

export { PullToRefresh } from './PullToRefresh';
export type { PullToRefreshProps } from './PullToRefresh';

export { EmptyState, EmptyStateSearch, EmptyStateFilter } from './EmptyState';
export type { EmptyStateProps, EmptyStateSearchProps, EmptyStateFilterProps } from './EmptyState';

export { TransactionList, TransactionListHeader } from './TransactionList';
export type { 
  TransactionListProps, 
  TransactionListState, 
  TransactionListHeaderProps 
} from './TransactionList';

// Sample data for testing
export { sampleTransactions } from './TransactionList';

// ============================================
// HOOKS
// ============================================

export { 
  useSwipeGesture, 
  createSpring, 
  useSpringAnimation 
} from './useSwipeGesture';
export type { 
  SwipeConfig, 
  SwipeState, 
  SwipeHandlers, 
  SwipeDirection,
  UseSwipeGestureReturn,
  SpringAnimation 
} from './useSwipeGesture';

// ============================================
// CONSTANTS
// ============================================

/** Swipe configuration defaults */
export const SWIPE_CONFIG = {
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
} as const;

/** Pull to refresh configuration defaults */
export const PULL_TO_REFRESH_CONFIG = {
  threshold: 120,
  maxPullDistance: 200,
  indicatorHeight: 80,
  spring: {
    stiffness: 400,
    damping: 30,
    mass: 0.8,
  },
} as const;

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Format currency amount
 */
export function formatCurrency(amount: number, currency: string = 'USD'): string {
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
export function formatRelativeDate(date: Date): string {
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
 * Check if two dates are the same day
 */
export function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

/**
 * Check if date is today
 */
export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

/**
 * Check if date is yesterday
 */
export function isYesterday(date: Date): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return isSameDay(date, yesterday);
}

/**
 * Format date label for timeline
 */
export function formatDateLabel(date: Date): string {
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  
  if (diffDays < 7) {
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  }
  
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Group transactions by date
 */
export function groupTransactionsByDate<T extends { date: Date }>(
  transactions: T[]
): Map<string, { date: Date; label: string; items: T[] }> {
  const groups = new Map<string, { date: Date; label: string; items: T[] }>();

  // Sort by date (newest first)
  const sorted = [...transactions].sort((a, b) => b.date.getTime() - a.date.getTime());

  sorted.forEach((item) => {
    const dateKey = new Date(
      item.date.getFullYear(),
      item.date.getMonth(),
      item.date.getDate()
    );
    const key = dateKey.toISOString().split('T')[0];

    if (!groups.has(key)) {
      groups.set(key, {
        date: dateKey,
        label: formatDateLabel(dateKey),
        items: [],
      });
    }

    groups.get(key)!.items.push(item);
  });

  return groups;
}

/**
 * Trigger haptic feedback
 */
export function triggerHaptic(type: 'light' | 'medium' | 'heavy' = 'light'): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    const patterns: Record<string, number | number[]> = {
      light: 10,
      medium: 20,
      heavy: [10, 50, 10],
    };
    navigator.vibrate(patterns[type]);
  }
}

// ============================================
// DEFAULT EXPORT
// ============================================

export { TransactionList as default } from './TransactionList';
