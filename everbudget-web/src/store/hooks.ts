/**
 * ============================================
 * REDUX HOOKS - Typed hooks for EverBudget
 * ============================================
 * 
 * These hooks provide type safety and additional functionality
 * for accessing Redux state and dispatching actions.
 * 
 * Usage:
 *   const dispatch = useAppDispatch();
 *   const transactions = useAppSelector(selectAllTransactions);
 *   const { balance } = useDashboardData();
 */

import { useDispatch, useSelector, useStore } from 'react-redux';
import { useCallback, useEffect, useMemo } from 'react';
import type { RootState, AppDispatch } from './index';
import {
  // Selectors
  selectComputedBalance,
  selectExpensesByCategory,
  selectTopSpendingCategories,
  selectTotalBudgetStats,
  selectIsAppLoading,
  selectAppErrors,
  selectAllCategories,
  selectAllBudgets,
  selectAllTransactions,
  selectInsights,
  selectActiveBudgetAlerts,
  
  // Actions
  loadTransactions,
  loadCategories,
  loadBudgets,
  generateInsights,
} from './index';

// ============================================
// BASE TYPED HOOKS
// ============================================

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppStore = useStore.withTypes<typeof import('./index').store>();

// ============================================
// DOMAIN-SPECIFIC HOOKS
// ============================================

/**
 * Hook to get computed balance data
 * Uses memoized selector for performance
 */
export function useBalance() {
  return useAppSelector(selectComputedBalance);
}

/**
 * Hook to get recent transactions
 * @param count Number of transactions to return
 */
export function useRecentTransactions(count: number = 5) {
  const transactions = useAppSelector(selectAllTransactions);
  return useMemo(() => transactions.slice(0, count), [transactions, count]);
}

/**
 * Hook to get expenses grouped by category
 */
export function useExpensesByCategory() {
  return useAppSelector(selectExpensesByCategory);
}

/**
 * Hook to get dashboard summary data
 * Combines balance, recent transactions, categories, budgets, and insights
 */
export function useDashboardData() {
  const balance = useBalance();
  const recentTransactions = useRecentTransactions(5);
  const topCategories = useAppSelector(selectTopSpendingCategories);
  const budgetStats = useAppSelector(selectTotalBudgetStats);
  const insights = useAIInsights();
  
  return useMemo(() => ({
    balance,
    recentTransactions,
    topCategories: topCategories.slice(0, 3),
    budgetStats,
    insights: insights.slice(0, 2),
    hasData: recentTransactions.length > 0,
  }), [balance, recentTransactions, topCategories, budgetStats, insights]);
}

/**
 * Hook to check if any part of the app is loading
 */
export function useIsLoading() {
  return useAppSelector(selectIsAppLoading);
}

/**
 * Hook to get all app errors
 */
export function useAppErrors() {
  return useAppSelector(selectAppErrors);
}

/**
 * Hook to get all categories
 */
export function useCategories() {
  return useAppSelector(selectAllCategories);
}

/**
 * Hook to get all budgets
 */
export function useBudgets() {
  return useAppSelector(selectAllBudgets);
}

/**
 * Hook to get budget alerts
 */
export function useBudgetAlerts() {
  return useAppSelector(selectActiveBudgetAlerts);
}

/**
 * Hook to get AI insights
 */
export function useAIInsights() {
  return useAppSelector(selectInsights);
}

// ============================================
// DATA LOADING HOOKS
// ============================================

/**
 * Hook to initialize dashboard data
 * Loads all necessary data for the dashboard view
 */
export function useInitializeDashboard() {
  const dispatch = useAppDispatch();
  
  const initialize = useCallback(() => {
    dispatch(loadTransactions());
    dispatch(loadCategories());
    dispatch(loadBudgets());
    dispatch(generateInsights());
  }, [dispatch]);
  
  return initialize;
}

/**
 * Hook to automatically load dashboard data on mount
 */
export function useDashboardInit() {
  const initialize = useInitializeDashboard();
  
  useEffect(() => {
    initialize();
  }, [initialize]);
}

// ============================================
// UTILITY HOOKS
// ============================================

/**
 * Hook to check if user has any data
 * Useful for showing empty states
 */
export function useHasData() {
  const transactions = useAppSelector(state => state.transactions.items);
  return useMemo(() => transactions.length > 0, [transactions]);
}

/**
 * Hook to get current month's spending
 */
export function useCurrentMonthSpending() {
  return useAppSelector(state => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    return state.transactions.items
      .filter(t => {
        const date = new Date(t.date);
        return t.type === 'expense' && 
               date.getMonth() === currentMonth && 
               date.getFullYear() === currentYear;
      })
      .reduce((sum, t) => sum + t.amount, 0);
  });
}

/**
 * Hook to safely access nested state
 * Returns undefined if path doesn't exist instead of throwing
 */
export function useSafeSelector<T>(
  selector: (state: RootState) => T,
  defaultValue: T
): T {
  try {
    return useAppSelector(selector) ?? defaultValue;
  } catch {
    return defaultValue;
  }
}
