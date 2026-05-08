// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
}

// Transaction Types - Web Version (No Receipts)
export interface Transaction {
  id: string;
  amount: number;
  date: number;
  categoryId: string | null;
  categoryName?: string;
  categoryIcon?: string;
  categoryColor?: string;
  description: string | null;
  note: string | null;
  type: 'expense' | 'income';
  source: string;
  createdAt: number;
  updatedAt: number;
}

// Budget Types
export interface BudgetCategory {
  id: string;
  name: string;
  limit: number;
  spent: number;
  color: string;
  icon: string;
  period: 'monthly' | 'weekly';
}

// AI Insight Types - Enhanced
export type InsightType = 'spending' | 'budget' | 'saving' | 'trend' | 'alert';
export type InsightSeverity = 'info' | 'warning' | 'critical';

export interface AIInsight {
  id: string;
  type: InsightType;
  title: string;
  description: string;
  severity: InsightSeverity;
  categoryId?: string;
  amount?: number;
  percentage?: number;
  action?: {
    label: string;
    route: string;
  };
  createdAt: number;
}

// Legacy Spending Insight (for backward compatibility)
export interface SpendingInsight {
  id: string;
  type: 'spending_pattern' | 'saving_opportunity' | 'budget_alert' | 'trend' | 'tip';
  title: string;
  message: string;
  value?: number;
  category?: string;
  severity: 'low' | 'medium' | 'high';
  createdAt: number;
}

export interface AISummary {
  totalIncome: number;
  totalExpense: number;
  netSavings: number;
  topSpendingCategories: CategoryBreakdown[];
  unusualTransactions: Transaction[];
  recommendations: string[];
}

// Goal Types
export interface Goal {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline: string;
  category: string;
}

// Export Types
export interface ExportOptions {
  format: 'csv' | 'json';
  dateRange: { start: string; end: string } | null;
  categories: string[] | null;
}

// Date Filter Types
export type DateRange = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom';

export interface DateFilter {
  range: DateRange;
  startDate: number | null;
  endDate: number | null;
}

// Chart Data Types
export interface ChartDataPoint {
  label: string;
  value: number;
  date: string;
}

export interface CategoryBreakdown {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon?: string;
  amount: number;
  percentage: number;
  count: number;
  trend?: 'up' | 'down' | 'stable';
}

// Time Series Data for Analysis
export interface TimeSeriesData {
  date: string;
  income: number;
  expense: number;
  balance: number;
}

// Comparison Types
export interface SpendingComparison {
  currentPeriod: number;
  previousPeriod: number;
  change: number;
  changePercentage: number;
}

// App State Types
export interface AppState {
  hasCompletedOnboarding: boolean;
  lastBackupDate: string | null;
  preferredCurrency: string;
}

// Database Types for Web
export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
  isDefault: boolean;
  sortOrder: number;
  createdAt: number;
}

export interface Budget {
  id: string;
  categoryId: string | null;
  categoryName?: string;
  categoryIcon?: string;
  categoryColor?: string;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: number;
  endDate: number | null;
  alertThreshold: number;
  isActive: boolean;
  createdAt: number;
  updatedAt: number;
  spent?: number;
  remaining?: number;
  percentageUsed?: number;
  isOverBudget?: boolean;
  daysRemaining?: number;
}

export interface CreateTransactionInput {
  amount: number;
  type: 'income' | 'expense';
  categoryId?: string;
  description?: string;
  note?: string;
  date: number;
  source?: string;
}

export interface MonthlyStats {
  month: string;
  income: number;
  expense: number;
  balance: number;
}

// Analysis Types
export interface BudgetHealth {
  budgetId: string;
  categoryName: string;
  budgetAmount: number;
  spent: number;
  remaining: number;
  percentageUsed: number;
  daysRemaining: number;
  projectedSpend: number;
  isAtRisk: boolean;
  isOverBudget: boolean;
}

export interface SpendingPattern {
  categoryId: string;
  categoryName: string;
  currentMonth: number;
  previousMonth: number;
  change: number;
  changePercentage: number;
  trend: 'up' | 'down' | 'stable';
}

export interface RecurringTransaction {
  categoryId: string;
  categoryName: string;
  amount: number;
  frequency: 'weekly' | 'monthly';
  estimatedMonthlyCost: number;
}
