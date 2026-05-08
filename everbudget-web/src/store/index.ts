/**
 * 🏪 Redux Store for Web
 * AI-Powered Budget Tracking & Spending Analysis
 * Firebase Backend
 * 
 * Architecture:
 * - Single source of truth with normalized state
 * - Memoized selectors for derived data
 * - Async thunks for side effects
 * - Proper error handling
 */

import { configureStore, type Middleware } from '@reduxjs/toolkit';

// Import slices
import transactionReducer from './slices/transactionSlice';
import categoryReducer from './slices/categorySlice';
import budgetReducer from './slices/budgetSlice';
import aiInsightsReducer from './slices/aiInsightsSlice';
import authReducer from './slices/authSlice';

// Logger middleware (dev only)
const loggerMiddleware: Middleware = () => (next) => (action) => {
  if (import.meta.env.DEV) {
    console.log('🔄 Dispatch:', action);
  }
  return next(action);
};

// Store configuration
export const store = configureStore({
  reducer: {
    transactions: transactionReducer,
    categories: categoryReducer,
    budgets: budgetReducer,
    aiInsights: aiInsightsReducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['transactions/load/fulfilled', 'budgets/load/fulfilled', 'auth/init/fulfilled'],
        ignoredPaths: ['auth.session'],
      },
    }).concat(import.meta.env.DEV ? [loggerMiddleware] : []),
  devTools: import.meta.env.DEV,
});

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Re-export all selectors
export * from './selectors';

// Re-export slice actions for convenience
export {
  clearTransactionError,
  setSearchQuery,
  clearTransactions,
  loadTransactions,
  addTransaction,
  deleteTransaction,
  searchTransactions,
} from './slices/transactionSlice';

export {
  clearCategoryError,
  loadCategories,
  addCategory,
  deleteCategory,
  updateCategory,
} from './slices/categorySlice';

export {
  clearBudgetError,
  loadBudgets,
  addBudget,
  deleteBudget,
} from './slices/budgetSlice';

export {
  clearInsights,
  clearInsightsCache,
  dismissInsight,
  dismissInsightsByType,
  generateInsights,
  generateAISummary,
  predictSpending,
  refreshInsights,
} from './slices/aiInsightsSlice';

export {
  clearError,
  setUser,
  setSession,
  signUp,
  signIn,
  signOut,
  getCurrentUser,
  resetPassword,
  signInWithGoogle,
} from './slices/authSlice';
