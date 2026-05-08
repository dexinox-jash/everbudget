/**
 * 💾 Database Module
 * Firebase Backend - Cloud Sync Enabled
 */

// Transaction Repository
export {
  create as createTransaction,
  getAll as getAllTransactions,
  getRecent as getRecentTransactions,
  getByDateRange as getTransactionsByDateRange,
  getById as getTransactionById,
  update as updateTransaction,
  deleteTransaction,
  getBalance,
  getMonthlyStats,
  search as searchTransactions,
} from './firebase/TransactionRepository';

// Category Repository
export {
  create as createCategory,
  getAll as getAllCategories,
  getByType as getCategoriesByType,
  getById as getCategoryById,
  update as updateCategory,
  deleteCategory,
} from './firebase/CategoryRepository';

// Budget Repository
export {
  create as createBudget,
  getAll as getAllBudgets,
  getActive as getActiveBudgets,
  getById as getBudgetById,
  update as updateBudget,
  deleteBudget,
  deactivate as deactivateBudget,
  calculateSpending,
} from './firebase/BudgetRepository';

// Re-export types from central types file
export type {
  Transaction,
  Category,
  Budget,
  MonthlyStats,
  CreateTransactionInput,
} from '@/types';

// CreateCategoryInput - fields needed to create a category
export interface CreateCategoryInput {
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
  isDefault?: boolean;
  sortOrder?: number;
}

// CreateBudgetInput - fields needed to create a budget  
export interface CreateBudgetInput {
  categoryId: string | null;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: number;
  endDate?: number | null;
  alertThreshold?: number;
  isActive?: boolean;
}
