/**
 * ============================================
 * REDUX SELECTORS - Memoized with createSelector
 * Centralized state selection and derived data computation
 * ============================================
 */

import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './index';

// ============================================
// BASE SELECTORS - Direct state access
// ============================================

// Auth selectors
export const selectAuthState = (state: RootState) => state.auth;
export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated;
export const selectAuthLoading = (state: RootState) => state.auth.isLoading;
export const selectAuthError = (state: RootState) => state.auth.error;

// Transaction selectors
export const selectTransactionState = (state: RootState) => state.transactions;
export const selectAllTransactions = (state: RootState) => state.transactions.items;
export const selectTransactionsLoading = (state: RootState) => state.transactions.isLoading;
export const selectTransactionsError = (state: RootState) => state.transactions.error;
export const selectSearchQuery = (state: RootState) => state.transactions.searchQuery;
export const selectMonthlyStats = (state: RootState) => state.transactions.monthlyStats;

// Category selectors
export const selectCategoryState = (state: RootState) => state.categories;
export const selectAllCategories = (state: RootState) => state.categories.items;
export const selectIncomeCategories = (state: RootState) => state.categories.incomeCategories;
export const selectExpenseCategories = (state: RootState) => state.categories.expenseCategories;
export const selectCategoriesLoading = (state: RootState) => state.categories.isLoading;
export const selectCategoriesError = (state: RootState) => state.categories.error;

// Budget selectors
export const selectBudgetState = (state: RootState) => state.budgets;
export const selectAllBudgets = (state: RootState) => state.budgets.items;
export const selectBudgetAlerts = (state: RootState) => state.budgets.alerts;
export const selectBudgetsLoading = (state: RootState) => state.budgets.isLoading;
export const selectBudgetsError = (state: RootState) => state.budgets.error;

// AI Insights selectors
export const selectAIInsightsState = (state: RootState) => state.aiInsights;
export const selectInsights = (state: RootState) => state.aiInsights.insights;
export const selectAISummary = (state: RootState) => state.aiInsights.summary;
export const selectPredictedSpending = (state: RootState) => state.aiInsights.predictedSpending;
export const selectAIInsightsLoading = (state: RootState) => state.aiInsights.isLoading;
export const selectAIInsightsRefreshing = (state: RootState) => state.aiInsights.isRefreshing;
export const selectAIInsightsError = (state: RootState) => state.aiInsights.error;
export const selectInsightsLastGenerated = (state: RootState) => state.aiInsights.lastGenerated;

// AI Insights derived selectors
export const selectCriticalInsights = createSelector(
  [selectInsights],
  (insights) => insights.filter(i => i.severity === 'critical')
);

export const selectWarningInsights = createSelector(
  [selectInsights],
  (insights) => insights.filter(i => i.severity === 'warning')
);

export const selectInfoInsights = createSelector(
  [selectInsights],
  (insights) => insights.filter(i => i.severity === 'info')
);

export const selectBudgetInsights = createSelector(
  [selectInsights],
  (insights) => insights.filter(i => i.type === 'budget')
);

export const selectSpendingInsights = createSelector(
  [selectInsights],
  (insights) => insights.filter(i => i.type === 'spending')
);

export const selectSavingsInsights = createSelector(
  [selectInsights],
  (insights) => insights.filter(i => i.type === 'saving')
);

export const selectAlertInsights = createSelector(
  [selectInsights],
  (insights) => insights.filter(i => i.type === 'alert')
);

export const selectTrendInsights = createSelector(
  [selectInsights],
  (insights) => insights.filter(i => i.type === 'trend')
);

export const selectHasCriticalInsights = createSelector(
  [selectCriticalInsights],
  (insights) => insights.length > 0
);

export const selectInsightsByCategory = createSelector(
  [selectInsights, (_state: RootState, categoryId: string) => categoryId],
  (insights, categoryId) => insights.filter(i => i.categoryId === categoryId)
);

export const selectInsightsCount = createSelector(
  [selectInsights],
  (insights) => ({
    total: insights.length,
    critical: insights.filter(i => i.severity === 'critical').length,
    warning: insights.filter(i => i.severity === 'warning').length,
    info: insights.filter(i => i.severity === 'info').length,
  })
);

// ============================================
// MEMOIZED DERIVED SELECTORS - Computed data
// ============================================

// --- Transaction Selectors ---

/**
 * Get recent transactions (limited count, defaults to all)
 */
export const selectRecentTransactions = createSelector(
  [selectAllTransactions, (_state: RootState, count?: number) => count],
  (transactions, count) => count ? transactions.slice(0, count) : transactions
);

/**
 * Get transactions filtered by type (income/expense)
 */
export const selectTransactionsByType = createSelector(
  [selectAllTransactions, (_state: RootState, type: 'income' | 'expense') => type],
  (transactions, type) => transactions.filter(t => t.type === type)
);

/**
 * Calculate total income from transactions
 * Note: Uses transaction data directly, not stored balance
 * This ensures single source of truth
 */
export const selectTotalIncome = createSelector(
  [selectAllTransactions],
  (transactions) => transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)
);

/**
 * Calculate total expenses from transactions
 * Note: Uses transaction data directly, not stored balance
 * This ensures single source of truth
 */
export const selectTotalExpenses = createSelector(
  [selectAllTransactions],
  (transactions) => transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)
);

/**
 * Calculate balance from transactions
 * Computed from income - expenses for single source of truth
 */
export const selectComputedBalance = createSelector(
  [selectTotalIncome, selectTotalExpenses],
  (income, expenses) => ({
    income,
    expense: expenses,
    balance: income - expenses,
  })
);

/**
 * Get expense transactions grouped by category
 */
export const selectExpensesByCategory = createSelector(
  [selectAllTransactions, selectAllCategories],
  (transactions, categories) => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
    
    const categoryMap = new Map();
    
    // Initialize with all expense categories
    categories
      .filter(c => c.type === 'expense')
      .forEach(c => {
        categoryMap.set(c.id, {
          categoryId: c.id,
          categoryName: c.name,
          categoryColor: c.color,
          categoryIcon: c.icon,
          amount: 0,
          count: 0,
          percentage: 0,
        });
      });
    
    // Aggregate expenses
    expenses.forEach(t => {
      const key = t.categoryId || 'uncategorized';
      const existing = categoryMap.get(key) || {
        categoryId: key,
        categoryName: t.categoryName || 'Uncategorized',
        categoryColor: t.categoryColor || '#999',
        categoryIcon: t.categoryIcon || 'help-circle',
        amount: 0,
        count: 0,
        percentage: 0,
      };
      existing.amount += t.amount;
      existing.count += 1;
      categoryMap.set(key, existing);
    });
    
    // Calculate percentages
    const result = Array.from(categoryMap.values());
    result.forEach(c => {
      c.percentage = totalExpenses > 0 ? (c.amount / totalExpenses) * 100 : 0;
    });
    
    // Sort by amount descending
    return result.sort((a, b) => b.amount - a.amount);
  }
);

/**
 * Get transactions grouped by date
 */
export const selectTransactionsByDate = createSelector(
  [selectAllTransactions],
  (transactions) => {
    const grouped = transactions.reduce((groups, transaction) => {
      const date = new Date(transaction.date).toLocaleDateString(undefined, {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(transaction);
      return groups;
    }, {} as Record<string, typeof transactions>);
    
    // Sort dates in descending order
    const sortedDates = Object.keys(grouped).sort((a, b) => 
      new Date(b).getTime() - new Date(a).getTime()
    );
    
    return sortedDates.map(date => ({
      date,
      transactions: grouped[date],
      total: grouped[date].reduce((sum, t) => 
        sum + (t.type === 'income' ? t.amount : -t.amount), 0
      ),
    }));
  }
);

/**
 * Get top spending categories (defaults to top 5)
 */
export const selectTopSpendingCategories = createSelector(
  [selectExpensesByCategory, (_state: RootState, limit?: number) => limit],
  (categories, limit) => limit ? categories.slice(0, limit) : categories
);

// --- Budget Selectors ---

/**
 * Get budgets with computed status
 */
export const selectBudgetsWithStatus = createSelector(
  [selectAllBudgets],
  (budgets) => budgets.map(budget => {
    const percentage = budget.percentageUsed || 0;
    const isOverBudget = percentage >= 100;
    const isNearLimit = percentage >= (budget.alertThreshold || 80) && !isOverBudget;
    
    return {
      ...budget,
      isOverBudget,
      isNearLimit,
      remaining: Math.max(0, budget.amount - (budget.spent || 0)),
    };
  })
);

/**
 * Get active budget alerts
 */
export const selectActiveBudgetAlerts = createSelector(
  [selectAllBudgets],
  (budgets) => budgets.filter(b => {
    const percentage = b.percentageUsed || 0;
    return percentage >= (b.alertThreshold || 80);
  })
);

/**
 * Get total budget stats
 */
export const selectTotalBudgetStats = createSelector(
  [selectAllBudgets],
  (budgets) => {
    const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
    const totalSpent = budgets.reduce((sum, b) => sum + (b.spent || 0), 0);
    
    return {
      totalBudget,
      totalSpent,
      remaining: Math.max(0, totalBudget - totalSpent),
      overallProgress: totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0,
    };
  }
);

// --- Dashboard Selectors ---

/**
 * Get dashboard summary data
 * Combines data from multiple slices for dashboard view
 */
export const selectDashboardSummary = createSelector(
  [
    selectComputedBalance,
    selectRecentTransactions,
    selectTopSpendingCategories,
    selectTotalBudgetStats,
    selectInsights,
  ],
  (balance, recentTransactions, topCategories, budgetStats, insights) => ({
    balance,
    recentTransactions: recentTransactions.slice(0, 5),
    topCategories: topCategories.slice(0, 3),
    budgetStats,
    insights: insights.slice(0, 2),
    hasData: recentTransactions.length > 0,
  })
);

/**
 * Get global app loading state
 */
export const selectIsAppLoading = createSelector(
  [
    selectAuthLoading,
    selectTransactionsLoading,
    selectCategoriesLoading,
    selectBudgetsLoading,
  ],
  (authLoading, transactionsLoading, categoriesLoading, budgetsLoading) =>
    authLoading || transactionsLoading || categoriesLoading || budgetsLoading
);

/**
 * Get any app errors
 */
export const selectAppErrors = createSelector(
  [
    selectAuthError,
    selectTransactionsError,
    selectCategoriesError,
    selectBudgetsError,
  ],
  (authError, transactionsError, categoriesError, budgetsError) => ({
    auth: authError,
    transactions: transactionsError,
    categories: categoriesError,
    budgets: budgetsError,
    hasError: !!(authError || transactionsError || categoriesError || budgetsError),
  })
);
