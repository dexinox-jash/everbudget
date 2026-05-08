/**
 * Redux Store Configuration
 * Central state management with Redux Toolkit
 */

import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';

// Import slices
import authReducer from './slices/authSlice';
import transactionsReducer from './slices/transactionsSlice';
import budgetReducer from './slices/budgetSlice';
import goalsReducer from './slices/goalsSlice';
import uiReducer from './slices/uiSlice';
import scannerReducer from './slices/scannerSlice';
import analyticsReducer from './slices/analyticsSlice';

// Combine all reducers
const rootReducer = combineReducers({
  auth: authReducer,
  transactions: transactionsReducer,
  budget: budgetReducer,
  goals: goalsReducer,
  ui: uiReducer,
  scanner: scannerReducer,
  analytics: analyticsReducer,
});

// Create store
export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['scanner/setScanProgress'],
      },
    }),
  devTools: import.meta.env.MODE !== 'production',
});

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Custom hooks for TypeScript
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export default store;
