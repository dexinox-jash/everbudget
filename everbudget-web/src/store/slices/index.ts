/**
 * ============================================
 * REDUX SLICES - Barrel Export
 * ============================================
 * 
 * All slice reducers and actions are exported from here
 * for centralized imports.
 */

// Reducers
export { default as transactionReducer } from './transactionSlice';
export { default as categoryReducer } from './categorySlice';
export { default as budgetReducer } from './budgetSlice';
export { default as aiInsightsReducer } from './aiInsightsSlice';
export { default as authReducer } from './authSlice';

// Transaction Actions
export {
  loadTransactions,
  addTransaction,
  deleteTransaction,
  searchTransactions,
  clearTransactionError,
  setSearchQuery,
  clearTransactions,
} from './transactionSlice';

// Category Actions
export {
  loadCategories,
  addCategory,
  deleteCategory,
  updateCategory,
  clearCategoryError,
} from './categorySlice';

// Budget Actions
export {
  loadBudgets,
  addBudget,
  deleteBudget,
  clearBudgetError,
} from './budgetSlice';

// AI Insights Actions
export {
  generateInsights,
  generateAISummary,
  predictSpending,
  clearInsights,
  dismissInsight,
} from './aiInsightsSlice';

// Auth Actions
export {
  signUp,
  signIn,
  signOut,
  getCurrentUser,
  resetPassword,
  signInWithGoogle,
  clearError,
  setUser,
  setSession,
} from './authSlice';
