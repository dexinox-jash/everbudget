/**
 * 🏪 Redux Store for Web
 * AI-Powered Budget Tracking & Spending Analysis
 * Supabase Backend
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
      },
    }).concat(import.meta.env.DEV ? [loggerMiddleware] : []),
  devTools: import.meta.env.DEV,
});

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
