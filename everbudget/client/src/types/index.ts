/**
 * Core TypeScript types for Everbudget
 */

// ============================================================================
// USER & AUTHENTICATION
// ============================================================================

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
  preferences: UserPreferences;
  subscription: SubscriptionTier;
}

export interface UserPreferences {
  currency: CurrencyCode;
  language: LanguageCode;
  theme: ThemeMode;
  notificationsEnabled: boolean;
  weeklyReportEnabled: boolean;
  budgetAlertsEnabled: boolean;
}

export type SubscriptionTier = 'free' | 'pro' | 'enterprise';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'CAD' | 'AUD';
export type LanguageCode = 'en' | 'es' | 'fr' | 'de' | 'it' | 'pt' | 'ja' | 'zh';
export type ThemeMode = 'light' | 'dark' | 'system';

// ============================================================================
// TRANSACTIONS
// ============================================================================

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  currency: CurrencyCode;
  merchant: string;
  merchantLogo?: string;
  categoryId: string;
  subcategoryId?: string;
  notes?: string;
  tags: string[];
  receiptImageUrl?: string;
  receiptData?: ReceiptData;
  paymentMethod: PaymentMethod;
  date: string;
  createdAt: string;
  updatedAt: string;
  isRecurring: boolean;
  confidence: number;
  isDeleted: boolean;
}

export interface ReceiptData {
  rawText: string;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  tip?: number;
  total: number;
  merchantName: string;
  merchantAddress?: string;
  merchantPhone?: string;
  date: string;
  paymentMethod?: string;
}

export interface ReceiptItem {
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  category?: string;
}

export type PaymentMethod = 'cash' | 'credit_card' | 'debit_card' | 'digital_wallet' | 'bank_transfer' | 'other';

// ============================================================================
// CATEGORIES
// ============================================================================

export interface Category {
  id: string;
  userId: string | null;
  name: string;
  icon: string;
  color: string;
  type: 'expense' | 'income';
  parentId?: string;
  isSystem: boolean;
  budgetLimit?: number;
  order: number;
}

// ============================================================================
// BUDGET
// ============================================================================

export interface Budget {
  id: string;
  userId: string;
  name: string;
  period: BudgetPeriod;
  startDate: string;
  endDate?: string;
  totalLimit: number;
  spent: number;
  categories: BudgetCategory[];
  isActive: boolean;
}

export interface BudgetCategory {
  categoryId: string;
  limit: number;
  spent: number;
  alertThreshold: number;
}

export type BudgetPeriod = 'weekly' | 'monthly' | 'quarterly' | 'yearly';

// ============================================================================
// GOALS
// ============================================================================

export interface Goal {
  id: string;
  userId: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  category: GoalCategory;
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  createdAt: string;
  completedAt?: string;
}

export type GoalCategory = 'emergency_fund' | 'vacation' | 'major_purchase' | 'debt_repayment' | 'investment' | 'education' | 'other';

// ============================================================================
// AI & INSIGHTS
// ============================================================================

export interface AIInsight {
  id: string;
  userId: string;
  type: AIInsightType;
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'critical';
  category?: string;
  action?: AIAction;
  isRead: boolean;
  createdAt: string;
}

export type AIInsightType = 'spending_anomaly' | 'budget_alert' | 'saving_opportunity' | 'subscription_detected' | 'category_suggestion' | 'forecast';

export interface AIAction {
  label: string;
  action: string;
  payload?: Record<string, unknown>;
}

export interface OCRResult {
  success: boolean;
  text?: string;
  confidence: number;
  structuredData?: ReceiptData;
  processingTime: number;
  error?: OCRError;
}

export interface OCRError {
  code: string;
  message: string;
  retryable: boolean;
}

// ============================================================================
// ANALYTICS
// ============================================================================

export interface SpendingAnalytics {
  totalSpent: number;
  totalIncome: number;
  netSavings: number;
  averageDailySpend: number;
  topCategories: CategorySummary[];
  spendingTrend: TrendPoint[];
  comparisonToPrevious: number;
}

export interface CategorySummary {
  categoryId: string;
  categoryName: string;
  amount: number;
  percentage: number;
  trend: number;
}

export interface TrendPoint {
  date: string;
  amount: number;
  label?: string;
}

// ============================================================================
// UI STATE
// ============================================================================

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
}

export interface ModalState {
  isOpen: boolean;
  type: string | null;
  data?: unknown;
}

// ============================================================================
// API RESPONSES
// ============================================================================

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  code: string;
  message: string;
  errors?: Record<string, string[]>;
}

// ============================================================================
// ROUTES
// ============================================================================

export type AppRoute = 
  | '/'
  | '/login'
  | '/register'
  | '/dashboard'
  | '/scanner'
  | '/transactions'
  | '/budget'
  | '/analytics'
  | '/goals'
  | '/settings'
  | '/profile';
