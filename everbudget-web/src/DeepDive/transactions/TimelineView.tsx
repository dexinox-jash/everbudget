/**
 * ============================================
 * TIMELINE VIEW - TIME RIVER LAYOUT
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Vertical timeline layout with:
 * - Sticky date headers (Today, Yesterday, Oct 24)
 * - Glass blur effect on headers
 * - Transactions flowing downward like a river
 * - Pull-to-refresh integration
 * - Load more on scroll up
 * - Virtualization support placeholder
 * - Accessibility support
 */

import React, { useRef, useState, useCallback, useMemo, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { DropletCard, Transaction } from './DropletCard';
import { PullToRefresh } from './PullToRefresh';
import { EmptyState } from './EmptyState';

// ============================================
// TYPES
// ============================================

export interface TimelineViewProps {
  /** Array of transactions */
  transactions: Transaction[];
  /** Callback when user scrolls to load more */
  onLoadMore?: () => Promise<void>;
  /** Callback when user pulls to refresh */
  onRefresh?: () => Promise<void>;
  /** Whether there are more transactions to load */
  hasMore?: boolean;
  /** Loading state for pagination */
  loadingMore?: boolean;
  /** Additional CSS class */
  className?: string;
  /** Disable pull-to-refresh */
  disablePullToRefresh?: boolean;
  /** Reduced motion preference */
  reducedMotion?: boolean;
  /** Callback when a transaction is pressed */
  onTransactionPress?: (transaction: Transaction) => void;
  /** Callback when transaction is swiped left (delete) */
  onTransactionDelete?: (transaction: Transaction) => void;
  /** Callback when transaction is swiped right (categorize) */
  onTransactionCategorize?: (transaction: Transaction) => void;
  /** Empty state props */
  emptyStateProps?: Partial<React.ComponentProps<typeof EmptyState>>;
  /** Enable virtualization (for lists >50 items) */
  virtualize?: boolean;
  /** Number of items to render outside viewport */
  overscan?: number;
}

interface DateGroup {
  date: Date;
  label: string;
  transactions: Transaction[];
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Check if two dates are the same day
 */
function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

/**
 * Check if date is today
 */
function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

/**
 * Check if date is yesterday
 */
function isYesterday(date: Date): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return isSameDay(date, yesterday);
}

/**
 * Format date label for timeline header
 */
function formatDateLabel(date: Date): string {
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
function groupTransactionsByDate(transactions: Transaction[]): DateGroup[] {
  const groups: Map<string, DateGroup> = new Map();

  // Sort transactions by date (newest first)
  const sorted = [...transactions].sort((a, b) => b.date.getTime() - a.date.getTime());

  sorted.forEach((transaction) => {
    const dateKey = new Date(
      transaction.date.getFullYear(),
      transaction.date.getMonth(),
      transaction.date.getDate()
    );
    const key = dateKey.toISOString().split('T')[0];

    if (!groups.has(key)) {
      groups.set(key, {
        date: dateKey,
        label: formatDateLabel(dateKey),
        transactions: [],
      });
    }

    groups.get(key)!.transactions.push(transaction);
  });

  return Array.from(groups.values());
}

// ============================================
// DATE HEADER COMPONENT
// ============================================

interface DateHeaderProps {
  label: string;
  date: Date;
  transactionCount: number;
  reducedMotion?: boolean;
}

const DateHeader: React.FC<DateHeaderProps> = ({ 
  label, 
  date, 
  transactionCount,
  reducedMotion = false,
}) => {
  const isTodayLabel = label === 'Today';
  
  // Calculate total for the day
  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });

  return (
    <motion.div
      className="timeline-date-header"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        padding: '12px 16px',
        marginBottom: '8px',
        background: 'rgba(10, 10, 15, 0.85)',
        backdropFilter: 'blur(24px) saturate(180%)',
        WebkitBackdropFilter: 'blur(24px) saturate(180%)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
      }}
      initial={reducedMotion ? undefined : { opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Date label */}
          <h3
            style={{
              margin: 0,
              fontSize: 'clamp(0.9375rem, 2.5vw, 1.0625rem)',
              fontWeight: 600,
              color: isTodayLabel ? '#00F5FF' : '#FFFFFF',
              letterSpacing: '-0.01em',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            {isTodayLabel && (
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #00F5FF 0%, #0080FF 100%)',
                  boxShadow: '0 0 8px rgba(0, 245, 255, 0.5)',
                }}
              />
            )}
            {label}
          </h3>
          
          {/* Full date */}
          <span
            style={{
              fontSize: 'clamp(0.75rem, 2vw, 0.8125rem)',
              color: 'rgba(255, 255, 255, 0.48)',
            }}
          >
            {formattedDate}
          </span>
        </div>

        {/* Transaction count */}
        <span
          style={{
            fontSize: 'clamp(0.75rem, 2vw, 0.8125rem)',
            color: 'rgba(255, 255, 255, 0.48)',
            fontWeight: 500,
          }}
        >
          {transactionCount} {transactionCount === 1 ? 'transaction' : 'transactions'}
        </span>
      </div>
    </motion.div>
  );
};

// ============================================
// LOAD MORE TRIGGER
// ============================================

interface LoadMoreTriggerProps {
  onLoadMore: () => void;
  loading: boolean;
  hasMore: boolean;
  reducedMotion?: boolean;
}

const LoadMoreTrigger: React.FC<LoadMoreTriggerProps> = ({
  onLoadMore,
  loading,
  hasMore,
  reducedMotion = false,
}) => {
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          onLoadMore();
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );

    if (triggerRef.current) {
      observer.observe(triggerRef.current);
    }

    return () => observer.disconnect();
  }, [onLoadMore, hasMore, loading]);

  if (!hasMore) return null;

  return (
    <div
      ref={triggerRef}
      style={{
        padding: '24px 16px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {loading ? (
        <motion.div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: 'rgba(255, 255, 255, 0.48)',
            fontSize: '14px',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {/* Loading spinner */}
          <motion.div
            style={{
              width: 20,
              height: 20,
              borderRadius: '50%',
              border: '2px solid rgba(255, 255, 255, 0.1)',
              borderTopColor: '#00F5FF',
            }}
            animate={reducedMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          Loading more...
        </motion.div>
      ) : (
        <span
          style={{
            fontSize: '14px',
            color: 'rgba(255, 255, 255, 0.32)',
          }}
        >
          Scroll for more
        </span>
      )}
    </div>
  );
};

// ============================================
// TIMELINE RIVER DECORATION
// ============================================

const TimelineRiverDecoration: React.FC<{ reducedMotion?: boolean }> = ({ reducedMotion }) => {
  if (reducedMotion) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: '28px',
        top: 0,
        bottom: 0,
        width: '2px',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      {/* River line gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(180deg, 
            rgba(0, 245, 255, 0) 0%, 
            rgba(0, 245, 255, 0.3) 10%, 
            rgba(0, 128, 255, 0.2) 50%, 
            rgba(0, 245, 255, 0.3) 90%, 
            rgba(0, 245, 255, 0) 100%)`,
        }}
      />
      
      {/* Flowing particles */}
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={`river-particle-${i}`}
          style={{
            position: 'absolute',
            left: '-2px',
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: 'rgba(0, 245, 255, 0.6)',
            boxShadow: '0 0 8px rgba(0, 245, 255, 0.5)',
          }}
          animate={{
            top: ['0%', '100%'],
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            delay: i * 1,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================

export const TimelineView: React.FC<TimelineViewProps> = ({
  transactions,
  onLoadMore,
  onRefresh,
  hasMore = false,
  loadingMore = false,
  className = '',
  disablePullToRefresh = false,
  reducedMotion = false,
  onTransactionPress,
  onTransactionDelete,
  onTransactionCategorize,
  emptyStateProps,
  virtualize = false,
  overscan = 5,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Group transactions by date
  const dateGroups = useMemo(() => {
    return groupTransactionsByDate(transactions);
  }, [transactions]);

  // Handle refresh
  const handleRefresh = useCallback(async () => {
    if (!onRefresh || isRefreshing) return;
    
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  }, [onRefresh, isRefreshing]);

  // Handle load more
  const handleLoadMore = useCallback(async () => {
    if (!onLoadMore || loadingMore || !hasMore) return;
    await onLoadMore();
  }, [onLoadMore, loadingMore, hasMore]);

  // Empty state
  if (transactions.length === 0) {
    return (
      <div
        ref={containerRef}
        className={`timeline-view timeline-view--empty ${className}`}
        style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <EmptyState
          title="No transactions yet"
          subtitle="Your financial timeline will appear here once you add transactions"
          actionLabel="Add First Transaction"
          reducedMotion={reducedMotion}
          {...emptyStateProps}
        />
      </div>
    );
  }

  // Content renderer
  const renderContent = () => (
    <div
      className="timeline-content"
      style={{
        position: 'relative',
        padding: '0 16px 24px',
      }}
    >
      {/* River decoration */}
      <TimelineRiverDecoration reducedMotion={reducedMotion} />

      {/* Date groups */}
      <AnimatePresence mode="popLayout">
        {dateGroups.map((group, groupIndex) => (
          <motion.section
            key={group.date.toISOString()}
            className="timeline-date-group"
            style={{
              position: 'relative',
              marginBottom: groupIndex < dateGroups.length - 1 ? '24px' : 0,
            }}
            initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{
              duration: 0.3,
              delay: groupIndex * 0.05,
              ease: [0.4, 0, 0.2, 1],
            }}
            layout
          >
            {/* Sticky date header */}
            <DateHeader
              label={group.label}
              date={group.date}
              transactionCount={group.transactions.length}
              reducedMotion={reducedMotion}
            />

            {/* Transactions for this date */}
            <div
              className="timeline-transactions"
              style={{
                position: 'relative',
                paddingLeft: '16px',
              }}
            >
              {group.transactions.map((transaction, transactionIndex) => (
                <DropletCard
                  key={transaction.id}
                  transaction={transaction}
                  onPress={onTransactionPress}
                  onSwipeLeft={onTransactionDelete}
                  onSwipeRight={onTransactionCategorize}
                  index={transactionIndex}
                  reducedMotion={reducedMotion}
                />
              ))}
            </div>
          </motion.section>
        ))}
      </AnimatePresence>

      {/* Load more trigger */}
      {onLoadMore && (
        <LoadMoreTrigger
          onLoadMore={handleLoadMore}
          loading={loadingMore}
          hasMore={hasMore}
          reducedMotion={reducedMotion}
        />
      )}
    </div>
  );

  return (
    <div
      ref={containerRef}
      className={`timeline-view ${className}`}
      style={{
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {onRefresh && !disablePullToRefresh ? (
        <PullToRefresh
          onRefresh={handleRefresh}
          reducedMotion={reducedMotion}
          disabled={isRefreshing}
        >
          {renderContent()}
        </PullToRefresh>
      ) : (
        <div
          style={{
            height: '100%',
            overflow: 'auto',
          }}
        >
          {renderContent()}
        </div>
      )}
    </div>
  );
};

// ============================================
// VIRTUALIZED TIMELINE (For large lists)
// ============================================

export interface VirtualizedTimelineViewProps extends TimelineViewProps {
  /** Item height in pixels (for virtualization calculation) */
  itemHeight?: number;
  /** Header height in pixels */
  headerHeight?: number;
}

/**
 * Virtualized timeline for large transaction lists (>50 items)
 * Note: This is a placeholder implementation. Full virtualization
 * would require react-window or similar library.
 */
export const VirtualizedTimelineView: React.FC<VirtualizedTimelineViewProps> = ({
  itemHeight = 80,
  headerHeight = 60,
  ...props
}) => {
  // For now, delegate to regular TimelineView
  // Full virtualization would be implemented with react-window
  return <TimelineView {...props} virtualize={true} />;
};

// ============================================
// EXPORTS
// ============================================

export default TimelineView;
