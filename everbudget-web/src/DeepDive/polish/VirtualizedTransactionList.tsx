/**
 * ============================================
 * VIRTUALIZED TRANSACTION LIST
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Optimized list rendering for large datasets:
 * - react-window virtualization
 * - 60fps during scroll
 * - Dynamic row heights support
 * - Overscan for smooth scrolling
 * - No layout thrashing
 */

import React, { 
  useCallback, 
  useMemo, 
  useRef, 
  useEffect, 
  useState,
  forwardRef,
  memo,
} from 'react';
import { FixedSizeList, VariableSizeList, ListChildComponentProps } from 'react-window';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from './useReducedMotion';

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

export interface VirtualizedTransactionListProps {
  /** Array of transactions to display */
  transactions: Transaction[];
  /** Fixed row height (use with dynamicHeight=false) */
  rowHeight?: number;
  /** Enable dynamic row heights */
  dynamicHeight?: boolean;
  /** Function to get row height for dynamic lists */
  getRowHeight?: (index: number) => number;
  /** Number of extra rows to render outside viewport */
  overscan?: number;
  /** Callback when scrolling near end */
  onEndReached?: () => void;
  /** Threshold (px from bottom) to trigger onEndReached */
  endReachedThreshold?: number;
  /** Callback when a transaction is clicked */
  onTransactionClick?: (transaction: Transaction) => void;
  /** Callback when a transaction is swiped left */
  onSwipeLeft?: (transaction: Transaction) => void;
  /** Callback when a transaction is swiped right */
  onSwipeRight?: (transaction: Transaction) => void;
  /** Additional CSS class */
  className?: string;
  /** Container height (default: 100%) */
  height?: number | string;
  /** Container width (default: 100%) */
  width?: number | string;
  /** Enable item animations */
  animateItems?: boolean;
  /** Stagger delay for item animations */
  staggerDelay?: number;
  /** Loading more indicator */
  isLoadingMore?: boolean;
  /** Empty state component */
  emptyComponent?: React.ReactNode;
  /** Header component */
  headerComponent?: React.ReactNode;
  /** Footer component */
  footerComponent?: React.ReactNode;
  /** Custom row renderer */
  renderRow?: (props: TransactionRowProps) => React.ReactNode;
}

export interface TransactionRowProps {
  /** Transaction data */
  transaction: Transaction;
  /** Row index */
  index: number;
  /** Row style (required by react-window) */
  style: React.CSSProperties;
  /** Whether this is a new item */
  isNew?: boolean;
  /** Click handler */
  onClick?: (transaction: Transaction) => void;
  /** Swipe left handler */
  onSwipeLeft?: (transaction: Transaction) => void;
  /** Swipe right handler */
  onSwipeRight?: (transaction: Transaction) => void;
  /** Reduced motion preference */
  reducedMotion?: boolean;
}

// ============================================
// CONFIGURATION
// ============================================

const VIRTUALIZATION_CONFIG = {
  overscan: 5,        // Render extra rows
  rowHeight: 80,      // Default row height
  threshold: 100,     // px from bottom to trigger load more
  estimateRowHeight: 88, // For dynamic lists
} as const;

// ============================================
// UTILITY: Format currency
// ============================================

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));
}

// ============================================
// UTILITY: Format relative date
// ============================================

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

// ============================================
// COMPONENT: CategoryIcon
// ============================================

interface CategoryIconProps {
  icon: string;
  color: string;
  size?: number;
}

const CategoryIcon: React.FC<CategoryIconProps> = memo(({ icon, color, size = 40 }) => {
  const iconMap: Record<string, string> = {
    food: '🍔',
    restaurant: '🍽️',
    grocery: '🛒',
    shopping: '🛍️',
    transport: '🚗',
    travel: '✈️',
    entertainment: '🎬',
    health: '💊',
    fitness: '💪',
    education: '📚',
    bills: '📄',
    utilities: '💡',
    rent: '🏠',
    salary: '💰',
    investment: '📈',
    subscription: '🔄',
    coffee: '☕',
    default: '💳',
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
      aria-hidden="true"
    >
      {displayIcon}
    </div>
  );
});

CategoryIcon.displayName = 'CategoryIcon';

// ============================================
// COMPONENT: DefaultTransactionRow
// ============================================

export const DefaultTransactionRow: React.FC<TransactionRowProps> = memo(({
  transaction,
  index,
  style,
  onClick,
  onSwipeLeft,
  onSwipeRight,
  reducedMotion = false,
}) => {
  const isIncome = transaction.type === 'income';
  const amountColor = isIncome ? '#00FFA3' : '#FFFFFF';
  const amountPrefix = isIncome ? '+' : '-';
  
  const handleClick = useCallback(() => {
    onClick?.(transaction);
  }, [onClick, transaction]);
  
  const handleSwipeLeft = useCallback(() => {
    onSwipeLeft?.(transaction);
  }, [onSwipeLeft, transaction]);
  
  const handleSwipeRight = useCallback(() => {
    onSwipeRight?.(transaction);
  }, [onSwipeRight, transaction]);
  
  return (
    <motion.div
      style={{
        ...style,
        left: 0,
        right: 0,
        width: '100%',
      }}
      initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{
        duration: 0.3,
        delay: index * 0.02,
      }}
      layout
    >
      <div
        className="glass-card transaction-row"
        onClick={handleClick}
        style={{
          margin: '0 0 12px 0',
          padding: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          cursor: onClick ? 'pointer' : 'default',
          minHeight: '76px',
        }}
        role="button"
        tabIndex={0}
        aria-label={`${transaction.merchant}, ${amountPrefix}${formatCurrency(transaction.amount, transaction.currency)}, ${transaction.category}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            handleClick();
          }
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

          {/* Notes */}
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
  );
});

DefaultTransactionRow.displayName = 'DefaultTransactionRow';

// ============================================
// COMPONENT: InnerItemRenderer
// ============================================

interface InnerItemRendererProps {
  children: React.ReactNode;
  headerComponent?: React.ReactNode;
  footerComponent?: React.ReactNode;
}

const InnerItemRenderer = forwardRef<HTMLDivElement, InnerItemRendererProps>(
  ({ children, headerComponent, footerComponent }, ref) => {
    return (
      <div ref={ref} className="virtualized-list-inner">
        {headerComponent && (
          <div className="virtualized-list-header">{headerComponent}</div>
        )}
        {children}
        {footerComponent && (
          <div className="virtualized-list-footer">{footerComponent}</div>
        )}
      </div>
    );
  }
);

InnerItemRenderer.displayName = 'InnerItemRenderer';

// ============================================
// COMPONENT: LoadingMoreIndicator
// ============================================

const LoadingMoreIndicator: React.FC = () => {
  return (
    <div
      style={{
        padding: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        color: 'rgba(255,255,255,0.48)',
      }}
    >
      <motion.div
        style={{
          width: '20px',
          height: '20px',
          border: '2px solid rgba(255,255,255,0.1)',
          borderTopColor: '#00F5FF',
          borderRadius: '50%',
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
      <span style={{ fontSize: '14px' }}>Loading more...</span>
    </div>
  );
};

// ============================================
// COMPONENT: EmptyState
// ============================================

const EmptyState: React.FC<{ message?: string }> = ({ 
  message = 'No transactions yet' 
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 24px',
        color: 'rgba(255,255,255,0.48)',
        textAlign: 'center',
      }}
    >
      <svg
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        style={{ marginBottom: '16px', opacity: 0.5 }}
      >
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <line x1="9" y1="9" x2="15" y2="15" />
        <line x1="15" y1="9" x2="9" y2="15" />
      </svg>
      <p style={{ margin: 0, fontSize: '16px' }}>{message}</p>
    </div>
  );
};

// ============================================
// MAIN COMPONENT: VirtualizedTransactionList
// ============================================

export const VirtualizedTransactionList: React.FC<VirtualizedTransactionListProps> = ({
  transactions,
  rowHeight = VIRTUALIZATION_CONFIG.rowHeight,
  dynamicHeight = false,
  getRowHeight,
  overscan = VIRTUALIZATION_CONFIG.overscan,
  onEndReached,
  endReachedThreshold = VIRTUALIZATION_CONFIG.threshold,
  onTransactionClick,
  onSwipeLeft,
  onSwipeRight,
  className = '',
  height = '100%',
  width = '100%',
  animateItems = true,
  staggerDelay = 0.02,
  isLoadingMore = false,
  emptyComponent,
  headerComponent,
  footerComponent,
  renderRow,
}) => {
  const listRef = useRef<FixedSizeList | VariableSizeList>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollOffset, setScrollOffset] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const endReachedTriggered = useRef(false);
  
  // Reset end reached trigger when transactions change
  useEffect(() => {
    endReachedTriggered.current = false;
  }, [transactions.length]);
  
  // Handle scroll for end reached detection
  const handleScroll = useCallback(({ scrollOffset, scrollDirection }: { 
    scrollOffset: number; 
    scrollDirection: 'forward' | 'backward';
  }) => {
    setScrollOffset(scrollOffset);
    
    if (!onEndReached || !listRef.current || scrollDirection !== 'forward') return;
    
    const list = listRef.current;
    // @ts-ignore - accessing internal state
    const totalHeight = list.state?.itemSize * transactions.length || 0;
    // @ts-ignore - accessing internal state
    const clientHeight = list.props?.height || 0;
    
    const scrollBottom = scrollOffset + clientHeight;
    const distanceFromEnd = totalHeight - scrollBottom;
    
    if (distanceFromEnd < endReachedThreshold && !endReachedTriggered.current) {
      endReachedTriggered.current = true;
      onEndReached();
    }
  }, [onEndReached, endReachedThreshold, transactions.length]);
  
  // Row renderer
  const Row = useCallback(({ index, style }: ListChildComponentProps) => {
    const transaction = transactions[index];
    
    if (!transaction) return null;
    
    const rowProps: TransactionRowProps = {
      transaction,
      index,
      style: {
        ...style,
        top: `${parseFloat(String(style.top)) + (index * 12)}px`, // Account for gap
      },
      onClick: onTransactionClick,
      onSwipeLeft,
      onSwipeRight,
      reducedMotion: prefersReducedMotion,
    };
    
    if (renderRow) {
      return <>{renderRow(rowProps)}</>;
    }
    
    return <DefaultTransactionRow {...rowProps} />;
  }, [transactions, onTransactionClick, onSwipeLeft, onSwipeRight, prefersReducedMotion, renderRow]);
  
  // Dynamic row height getter
  const itemSizeGetter = useCallback((index: number) => {
    if (getRowHeight) {
      return getRowHeight(index) + 12; // Add gap
    }
    return rowHeight + 12;
  }, [getRowHeight, rowHeight]);
  
  // Empty state
  if (transactions.length === 0) {
    return (
      <div
        ref={containerRef}
        className={`virtualized-transaction-list empty ${className}`}
        style={{ height, width }}
      >
        {headerComponent}
        {emptyComponent || <EmptyState />}
        {footerComponent}
      </div>
    );
  }
  
  // Calculate container height
  const containerHeight = typeof height === 'string' 
    ? height 
    : Math.min(height, transactions.length * (rowHeight + 12) + 100);
  
  return (
    <div
      ref={containerRef}
      className={`virtualized-transaction-list ${className}`}
      style={{ 
        height: containerHeight, 
        width,
        position: 'relative',
      }}
    >
      {headerComponent && (
        <div className="virtualized-list-header" style={{ marginBottom: '12px' }}>
          {headerComponent}
        </div>
      )}
      
      {dynamicHeight ? (
        <VariableSizeList
          ref={listRef as React.RefObject<VariableSizeList>}
          height={typeof height === 'number' ? height : 400}
          itemCount={transactions.length}
          itemSize={itemSizeGetter}
          overscanCount={overscan}
          onScroll={handleScroll}
          width="100%"
          itemData={transactions}
        >
          {Row}
        </VariableSizeList>
      ) : (
        <FixedSizeList
          ref={listRef as React.RefObject<FixedSizeList>}
          height={typeof height === 'number' ? height : 400}
          itemCount={transactions.length}
          itemSize={rowHeight + 12}
          overscanCount={overscan}
          onScroll={handleScroll}
          width="100%"
          itemData={transactions}
        >
          {Row}
        </FixedSizeList>
      )}
      
      {isLoadingMore && <LoadingMoreIndicator />}
      
      {footerComponent && (
        <div className="virtualized-list-footer" style={{ marginTop: '12px' }}>
          {footerComponent}
        </div>
      )}
    </div>
  );
};

// ============================================
// COMPONENT: SimpleTransactionList (non-virtualized fallback)
// ============================================

interface SimpleTransactionListProps {
  transactions: Transaction[];
  onTransactionClick?: (transaction: Transaction) => void;
  onSwipeLeft?: (transaction: Transaction) => void;
  onSwipeRight?: (transaction: Transaction) => void;
  className?: string;
  maxItems?: number;
  emptyComponent?: React.ReactNode;
  headerComponent?: React.ReactNode;
  footerComponent?: React.ReactNode;
}

export const SimpleTransactionList: React.FC<SimpleTransactionListProps> = ({
  transactions,
  onTransactionClick,
  onSwipeLeft,
  onSwipeRight,
  className = '',
  maxItems,
  emptyComponent,
  headerComponent,
  footerComponent,
}) => {
  const prefersReducedMotion = useReducedMotion();
  
  const displayTransactions = maxItems 
    ? transactions.slice(0, maxItems) 
    : transactions;
  
  if (displayTransactions.length === 0) {
    return (
      <div className={`simple-transaction-list empty ${className}`}>
        {headerComponent}
        {emptyComponent || <EmptyState />}
        {footerComponent}
      </div>
    );
  }
  
  return (
    <div className={`simple-transaction-list ${className}`}>
      {headerComponent}
      
      <AnimatePresence mode="popLayout">
        {displayTransactions.map((transaction, index) => (
          <DefaultTransactionRow
            key={transaction.id}
            transaction={transaction}
            index={index}
            style={{ position: 'relative', width: '100%' }}
            onClick={onTransactionClick}
            onSwipeLeft={onSwipeLeft}
            onSwipeRight={onSwipeRight}
            reducedMotion={prefersReducedMotion}
          />
        ))}
      </AnimatePresence>
      
      {footerComponent}
    </div>
  );
};

// ============================================
// EXPORTS
// ============================================

export default VirtualizedTransactionList;
