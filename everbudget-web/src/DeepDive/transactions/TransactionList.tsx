/**
 * ============================================
 * TRANSACTION LIST - COMPLETE IMPLEMENTATION
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Complete transaction list component combining:
 * - TimelineView for time river layout
 * - DropletCard for swipeable transactions
 * - PullToRefresh for liquid refresh
 * - EmptyState for no data
 * - Sample data and state management
 */

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TimelineView } from './TimelineView';
import { DropletCard, Transaction } from './DropletCard';
import { EmptyState } from './EmptyState';
import { useSwipeGesture } from './useSwipeGesture';

// ============================================
// SAMPLE DATA
// ============================================

export const sampleTransactions: Transaction[] = [
  // Today
  {
    id: '1',
    merchant: 'Starbucks',
    amount: 5.67,
    currency: 'USD',
    category: 'coffee',
    categoryIcon: 'coffee',
    categoryColor: '#8B4513',
    date: new Date(),
    type: 'expense',
    notes: 'Morning latte',
  },
  {
    id: '2',
    merchant: 'Uber',
    amount: 24.50,
    currency: 'USD',
    category: 'transport',
    categoryIcon: 'transport',
    categoryColor: '#000000',
    date: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    type: 'expense',
  },
  {
    id: '3',
    merchant: 'Whole Foods',
    amount: 87.32,
    currency: 'USD',
    category: 'grocery',
    categoryIcon: 'grocery',
    categoryColor: '#2E8B57',
    date: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    type: 'expense',
    receiptUrl: 'https://example.com/receipt/3',
  },
  {
    id: '4',
    merchant: 'Salary Deposit',
    amount: 5000.00,
    currency: 'USD',
    category: 'salary',
    categoryIcon: 'salary',
    categoryColor: '#00FFA3',
    date: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    type: 'income',
  },
  
  // Yesterday
  {
    id: '5',
    merchant: 'Netflix',
    amount: 15.99,
    currency: 'USD',
    category: 'subscription',
    categoryIcon: 'subscription',
    categoryColor: '#E50914',
    date: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
    type: 'expense',
  },
  {
    id: '6',
    merchant: 'Amazon',
    amount: 129.99,
    currency: 'USD',
    category: 'shopping',
    categoryIcon: 'shopping',
    categoryColor: '#FF9900',
    date: new Date(Date.now() - 26 * 60 * 60 * 1000),
    type: 'expense',
    notes: 'Wireless headphones',
  },
  {
    id: '7',
    merchant: 'Chipotle',
    amount: 12.45,
    currency: 'USD',
    category: 'food',
    categoryIcon: 'food',
    categoryColor: '#A52A2A',
    date: new Date(Date.now() - 28 * 60 * 60 * 1000),
    type: 'expense',
  },
  
  // 2 days ago
  {
    id: '8',
    merchant: 'Shell Gas',
    amount: 45.00,
    currency: 'USD',
    category: 'transport',
    categoryIcon: 'transport',
    categoryColor: '#FFD700',
    date: new Date(Date.now() - 48 * 60 * 60 * 1000),
    type: 'expense',
  },
  {
    id: '9',
    merchant: 'Dividend Payment',
    amount: 125.50,
    currency: 'USD',
    category: 'investment',
    categoryIcon: 'investment',
    categoryColor: '#00FFA3',
    date: new Date(Date.now() - 50 * 60 * 60 * 1000),
    type: 'income',
  },
  
  // 3 days ago
  {
    id: '10',
    merchant: 'Target',
    amount: 234.56,
    currency: 'USD',
    category: 'shopping',
    categoryIcon: 'shopping',
    categoryColor: '#CC0000',
    date: new Date(Date.now() - 72 * 60 * 60 * 1000),
    type: 'expense',
    receiptUrl: 'https://example.com/receipt/10',
  },
  {
    id: '11',
    merchant: 'Planet Fitness',
    amount: 29.99,
    currency: 'USD',
    category: 'fitness',
    categoryIcon: 'fitness',
    categoryColor: '#9370DB',
    date: new Date(Date.now() - 74 * 60 * 60 * 1000),
    type: 'expense',
  },
  
  // 4 days ago
  {
    id: '12',
    merchant: 'Spotify',
    amount: 9.99,
    currency: 'USD',
    category: 'subscription',
    categoryIcon: 'subscription',
    categoryColor: '#1DB954',
    date: new Date(Date.now() - 96 * 60 * 60 * 1000),
    type: 'expense',
  },
  
  // 5 days ago
  {
    id: '13',
    merchant: 'CVS Pharmacy',
    amount: 34.67,
    currency: 'USD',
    category: 'health',
    categoryIcon: 'health',
    categoryColor: '#DC143C',
    date: new Date(Date.now() - 120 * 60 * 60 * 1000),
    type: 'expense',
  },
  
  // Last week
  {
    id: '14',
    merchant: 'Electric Company',
    amount: 145.00,
    currency: 'USD',
    category: 'utilities',
    categoryIcon: 'utilities',
    categoryColor: '#FFD700',
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    type: 'expense',
  },
  {
    id: '15',
    merchant: 'Rent Payment',
    amount: 2500.00,
    currency: 'USD',
    category: 'rent',
    categoryIcon: 'rent',
    categoryColor: '#4169E1',
    date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    type: 'expense',
  },
];

// ============================================
// TYPES
// ============================================

export interface TransactionListProps {
  /** Initial transactions */
  initialTransactions?: Transaction[];
  /** Callback when a transaction is selected */
  onTransactionSelect?: (transaction: Transaction) => void;
  /** Callback when a transaction is deleted */
  onTransactionDelete?: (transaction: Transaction) => void;
  /** Callback when a transaction is categorized */
  onTransactionCategorize?: (transaction: Transaction) => void;
  /** Callback when refresh is triggered */
  onRefresh?: () => Promise<void>;
  /** Callback when load more is triggered */
  onLoadMore?: () => Promise<Transaction[]>;
  /** Additional CSS class */
  className?: string;
  /** Reduced motion preference */
  reducedMotion?: boolean;
  /** Show add transaction button */
  showAddButton?: boolean;
  /** Callback when add button is clicked */
  onAddClick?: () => void;
  /** Empty state title */
  emptyTitle?: string;
  /** Empty state subtitle */
  emptySubtitle?: string;
}

export interface TransactionListState {
  transactions: Transaction[];
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  selectedTransaction: Transaction | null;
}

// ============================================
// ACTION TOAST
// ============================================

interface ActionToastProps {
  message: string;
  action?: string;
  onAction?: () => void;
  onClose?: () => void;
  reducedMotion?: boolean;
}

const ActionToast: React.FC<ActionToastProps> = ({
  message,
  action,
  onAction,
  onClose,
  reducedMotion = false,
}) => {
  return (
    <motion.div
      className="action-toast"
      style={{
        position: 'fixed',
        bottom: '100px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(18, 18, 26, 0.95)',
        backdropFilter: 'blur(24px)',
        border: '1px solid rgba(255, 255, 255, 0.06)',
        borderRadius: '16px',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        zIndex: 1000,
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
      }}
      initial={reducedMotion ? undefined : { opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: 10, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
    >
      <span
        style={{
          fontSize: '14px',
          color: '#FFFFFF',
        }}
      >
        {message}
      </span>
      
      {action && onAction && (
        <button
          onClick={onAction}
          style={{
            background: 'none',
            border: 'none',
            color: '#00F5FF',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            padding: '4px 8px',
          }}
        >
          {action}
        </button>
      )}
      
      <button
        onClick={onClose}
        style={{
          background: 'none',
          border: 'none',
          color: 'rgba(255, 255, 255, 0.48)',
          cursor: 'pointer',
          padding: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </motion.div>
  );
};

// ============================================
// ADD TRANSACTION BUTTON
// ============================================

interface AddTransactionButtonProps {
  onClick?: () => void;
  reducedMotion?: boolean;
}

const AddTransactionButton: React.FC<AddTransactionButtonProps> = ({
  onClick,
  reducedMotion = false,
}) => {
  return (
    <motion.button
      className="add-transaction-btn"
      onClick={onClick}
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #00F5FF 0%, #0080FF 100%)',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 20px rgba(0, 245, 255, 0.4)',
        zIndex: 100,
      }}
      whileHover={reducedMotion ? undefined : { scale: 1.1 }}
      whileTap={reducedMotion ? undefined : { scale: 0.95 }}
      initial={reducedMotion ? undefined : { scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      aria-label="Add transaction"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#020202" strokeWidth="2.5">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </motion.button>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================

export const TransactionList: React.FC<TransactionListProps> = ({
  initialTransactions = sampleTransactions,
  onTransactionSelect,
  onTransactionDelete,
  onTransactionCategorize,
  onRefresh,
  onLoadMore,
  className = '',
  reducedMotion = false,
  showAddButton = true,
  onAddClick,
  emptyTitle = 'No transactions yet',
  emptySubtitle = 'Your financial timeline will appear here once you add transactions',
}) => {
  // State
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [toast, setToast] = useState<{ message: string; action?: string; onAction?: () => void } | null>(null);
  const [deletedTransaction, setDeletedTransaction] = useState<Transaction | null>(null);

  // Check for reduced motion preference
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(reducedMotion);
  
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches || reducedMotion);
    
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches || reducedMotion);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [reducedMotion]);

  // Handle refresh
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      if (onRefresh) {
        await onRefresh();
      } else {
        // Simulate refresh
        await new Promise(resolve => setTimeout(resolve, 1500));
        // Shuffle transactions to simulate new data
        setTransactions(prev => [...prev].sort(() => Math.random() - 0.5));
      }
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh]);

  // Handle load more
  const handleLoadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    
    setLoadingMore(true);
    try {
      if (onLoadMore) {
        const newTransactions = await onLoadMore();
        setTransactions(prev => [...prev, ...newTransactions]);
        if (newTransactions.length === 0) {
          setHasMore(false);
        }
      } else {
        // Simulate loading more
        await new Promise(resolve => setTimeout(resolve, 1000));
        // For demo, just duplicate some transactions
        const moreTransactions = sampleTransactions.slice(0, 5).map(t => ({
          ...t,
          id: `${t.id}-${Date.now()}-${Math.random()}`,
          date: new Date(t.date.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        }));
        setTransactions(prev => [...prev, ...moreTransactions]);
      }
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, onLoadMore]);

  // Handle transaction press
  const handleTransactionPress = useCallback((transaction: Transaction) => {
    onTransactionSelect?.(transaction);
  }, [onTransactionSelect]);

  // Handle transaction delete
  const handleTransactionDelete = useCallback((transaction: Transaction) => {
    setDeletedTransaction(transaction);
    setTransactions(prev => prev.filter(t => t.id !== transaction.id));
    
    setToast({
      message: `Deleted "${transaction.merchant}"`,
      action: 'Undo',
      onAction: () => {
        if (deletedTransaction) {
          setTransactions(prev => [deletedTransaction, ...prev]);
          setDeletedTransaction(null);
        }
        setToast(null);
      },
    });

    // Auto-dismiss toast
    setTimeout(() => setToast(null), 5000);
    
    onTransactionDelete?.(transaction);
  }, [onTransactionDelete, deletedTransaction]);

  // Handle transaction categorize
  const handleTransactionCategorize = useCallback((transaction: Transaction) => {
    setToast({
      message: `Categorizing "${transaction.merchant}"`,
    });
    
    setTimeout(() => setToast(null), 2000);
    
    onTransactionCategorize?.(transaction);
  }, [onTransactionCategorize]);

  // Handle add transaction
  const handleAddClick = useCallback(() => {
    onAddClick?.();
  }, [onAddClick]);

  // Empty state
  if (transactions.length === 0 && !loading) {
    return (
      <div className={`transaction-list transaction-list--empty ${className}`}>
        <EmptyState
          title={emptyTitle}
          subtitle={emptySubtitle}
          actionLabel="Add First Transaction"
          onAction={handleAddClick}
          reducedMotion={prefersReducedMotion}
        />
        
        {showAddButton && (
          <AddTransactionButton
            onClick={handleAddClick}
            reducedMotion={prefersReducedMotion}
          />
        )}
      </div>
    );
  }

  return (
    <div className={`transaction-list ${className}`} style={{ height: '100%', position: 'relative' }}>
      {/* Timeline View */}
      <TimelineView
        transactions={transactions}
        onRefresh={handleRefresh}
        onLoadMore={handleLoadMore}
        hasMore={hasMore}
        loadingMore={loadingMore}
        onTransactionPress={handleTransactionPress}
        onTransactionDelete={handleTransactionDelete}
        onTransactionCategorize={handleTransactionCategorize}
        reducedMotion={prefersReducedMotion}
      />

      {/* Add Transaction Button */}
      {showAddButton && (
        <AddTransactionButton
          onClick={handleAddClick}
          reducedMotion={prefersReducedMotion}
        />
      )}

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <ActionToast
            message={toast.message}
            action={toast.action}
            onAction={toast.onAction}
            onClose={() => setToast(null)}
            reducedMotion={prefersReducedMotion}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// ============================================
// TRANSACTION LIST HEADER
// ============================================

export interface TransactionListHeaderProps {
  title?: string;
  transactionCount?: number;
  totalAmount?: number;
  currency?: string;
  onFilterClick?: () => void;
  onSearchClick?: () => void;
  className?: string;
}

export const TransactionListHeader: React.FC<TransactionListHeaderProps> = ({
  title = 'Transactions',
  transactionCount,
  totalAmount,
  currency = 'USD',
  onFilterClick,
  onSearchClick,
  className = '',
}) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div
      className={`transaction-list-header ${className}`}
      style={{
        padding: '16px 20px',
        background: 'rgba(10, 10, 15, 0.9)',
        backdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <h1
          style={{
            margin: 0,
            fontSize: 'clamp(1.25rem, 4vw, 1.5rem)',
            fontWeight: 600,
            color: '#FFFFFF',
            letterSpacing: '-0.02em',
          }}
        >
          {title}
        </h1>
        
        {(transactionCount !== undefined || totalAmount !== undefined) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginTop: '4px',
            }}
          >
            {transactionCount !== undefined && (
              <span
                style={{
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.48)',
                }}
              >
                {transactionCount} {transactionCount === 1 ? 'transaction' : 'transactions'}
              </span>
            )}
            
            {totalAmount !== undefined && (
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: totalAmount >= 0 ? '#00FFA3' : '#FF6B6B',
                }}
              >
                {totalAmount >= 0 ? '+' : ''}{formatCurrency(totalAmount)}
              </span>
            )}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        {onSearchClick && (
          <button
            onClick={onSearchClick}
            className="glass-button"
            style={{
              width: '40px',
              height: '40px',
              padding: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '12px',
            }}
            aria-label="Search transactions"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
        )}
        
        {onFilterClick && (
          <button
            onClick={onFilterClick}
            className="glass-button"
            style={{
              width: '40px',
              height: '40px',
              padding: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '12px',
            }}
            aria-label="Filter transactions"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

// ============================================
// EXPORTS
// ============================================

export default TransactionList;
