import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import type { Budget } from '@/types';

const COLLECTION_NAME = 'budgets';
const TRANSACTIONS_COLLECTION = 'transactions';

// Period type matching the types/index.ts
export type BudgetPeriod = 'weekly' | 'monthly' | 'yearly';

export interface CreateBudgetInput {
  categoryId: string | null;
  amount: number;
  period: BudgetPeriod;
  startDate: number;
  endDate?: number | null;
  alertThreshold?: number;
  isActive?: boolean;
}

// Helper to ensure numeric values
const ensureNumber = (value: unknown, defaultValue = 0): number => {
  if (typeof value === 'number' && !isNaN(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
};

// Helper to calculate period date range in milliseconds
const getPeriodDateRange = (
  period: BudgetPeriod,
  startDate: number
): { start: number; end: number } => {
  const start = new Date(startDate);
  const end = new Date(startDate);

  switch (period) {
    case 'weekly':
      end.setDate(start.getDate() + 7);
      break;
    case 'monthly':
      end.setMonth(start.getMonth() + 1);
      break;
    case 'yearly':
      end.setFullYear(start.getFullYear() + 1);
      break;
    default:
      end.setMonth(start.getMonth() + 1);
  }

  // Set to end of day for inclusive filtering
  end.setHours(23, 59, 59, 999);

  return { start: start.getTime(), end: end.getTime() };
};

// Fetch all categories for enrichment
const fetchCategoriesMap = async (userId: string): Promise<Map<string, any>> => {
  const categoriesQuery = query(
    collection(db, 'categories'),
    where('userId', '==', userId)
  );
  const categoriesSnapshot = await getDocs(categoriesQuery);
  const categoriesMap = new Map();
  categoriesSnapshot.docs.forEach((catDoc) => {
    categoriesMap.set(catDoc.id, { id: catDoc.id, ...catDoc.data() });
  });
  return categoriesMap;
};

// Calculate spending for a budget
const calculateBudgetSpending = async (
  userId: string,
  budget: Budget
): Promise<{ spent: number; remaining: number; percentageUsed: number; isOverBudget: boolean }> => {
  try {
    // Validate budget amount to prevent division by zero
    const budgetAmount = ensureNumber(budget.amount);
    if (budgetAmount <= 0) {
      return { 
        spent: 0, 
        remaining: 0, 
        percentageUsed: 0, 
        isOverBudget: false 
      };
    }

    const { start, end } = getPeriodDateRange(budget.period, budget.startDate);
    
    // Build query - use inclusive date range
    let q;
    if (budget.categoryId) {
      q = query(
        collection(db, TRANSACTIONS_COLLECTION),
        where('userId', '==', userId),
        where('categoryId', '==', budget.categoryId),
        where('type', '==', 'expense'),
        where('date', '>=', start),
        where('date', '<=', end)
      );
    } else {
      // For overall budgets (no category), get all expenses in date range
      q = query(
        collection(db, TRANSACTIONS_COLLECTION),
        where('userId', '==', userId),
        where('type', '==', 'expense'),
        where('date', '>=', start),
        where('date', '<=', end)
      );
    }

    const querySnapshot = await getDocs(q);
    let spent = 0;

    querySnapshot.docs.forEach((doc) => {
      const data = doc.data();
      spent += ensureNumber(data.amount);
    });

    const remaining = budgetAmount - spent;
    // Calculate percentage and cap at reasonable values for UI display
    const percentageUsed = budgetAmount > 0 ? Math.min((spent / budgetAmount) * 100, 999) : 0;
    const isOverBudget = spent > budgetAmount;

    return { spent, remaining, percentageUsed, isOverBudget };
  } catch (error) {
    console.error('Error calculating budget spending:', error);
    // Return zero spending if calculation fails
    return { 
      spent: 0, 
      remaining: ensureNumber(budget.amount), 
      percentageUsed: 0, 
      isOverBudget: false 
    };
  }
};

// Convert Firestore document to Budget type
const docToBudget = (doc: any): Budget => {
  const data = doc.data();
  return {
    id: doc.id,
    categoryId: data.categoryId || null,
    amount: ensureNumber(data.amount),
    period: data.period,
    startDate: data.startDate || 0,
    endDate: data.endDate || null,
    alertThreshold: ensureNumber(data.alertThreshold, 80),
    isActive: data.isActive !== false,
    createdAt: data.createdAt || 0,
    updatedAt: data.updatedAt || 0,
  };
};

// Enrich budget with category and spending data
const enrichBudget = async (
  budget: Budget,
  categoriesMap: Map<string, any>,
  userId: string
): Promise<Budget> => {
  // Add category info
  let enriched = { ...budget };
  
  if (budget.categoryId) {
    const category = categoriesMap.get(budget.categoryId);
    if (category) {
      enriched.categoryName = category.name;
      enriched.categoryIcon = category.icon;
      enriched.categoryColor = category.color;
    }
  }

  // Calculate spending
  const spending = await calculateBudgetSpending(userId, budget);
  enriched.spent = spending.spent;
  enriched.remaining = spending.remaining;
  enriched.percentageUsed = spending.percentageUsed;
  enriched.isOverBudget = spending.isOverBudget;

  return enriched;
};

export const create = async (
  userId: string,
  input: CreateBudgetInput
): Promise<Budget> => {
  try {
    // Validate input
    const amount = ensureNumber(input.amount);
    if (amount <= 0) {
      throw new Error('Budget amount must be a positive number');
    }

    const now = Date.now();
    const alertThreshold = ensureNumber(input.alertThreshold, 80);
    
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...input,
      userId,
      amount,
      alertThreshold,
      isActive: input.isActive !== false,
      endDate: input.endDate || null,
      createdAt: now,
      updatedAt: now,
    });

    const budget: Budget = {
      id: docRef.id,
      categoryId: input.categoryId || null,
      amount,
      period: input.period,
      startDate: input.startDate,
      endDate: input.endDate || null,
      alertThreshold,
      isActive: input.isActive !== false,
      createdAt: now,
      updatedAt: now,
    };

    // Calculate initial spending stats
    const spending = await calculateBudgetSpending(userId, budget);
    return {
      ...budget,
      ...spending,
    };
  } catch (error) {
    throw new Error(`Failed to create budget: ${error}`);
  }
};

export const getAll = async (userId: string): Promise<Budget[]> => {
  try {
    // Simple query without orderBy to avoid composite index requirement
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId)
    );

    const [querySnapshot, categoriesMap] = await Promise.all([
      getDocs(q),
      fetchCategoriesMap(userId),
    ]);

    // Sort in memory instead of using orderBy
    const budgets = querySnapshot.docs
      .map(docToBudget)
      .sort((a, b) => b.createdAt - a.createdAt);
    
    const enrichedBudgets = await Promise.all(
      budgets.map((b) => enrichBudget(b, categoriesMap, userId))
    );

    return enrichedBudgets;
  } catch (error) {
    console.error('[BudgetRepository] Failed to get budgets:', error);
    // Return empty array instead of throwing to prevent app crash
    return [];
  }
};

export const getActive = async (userId: string): Promise<Budget[]> => {
  try {
    // Simple query without orderBy to avoid composite index requirement
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      where('isActive', '==', true)
    );

    const [querySnapshot, categoriesMap] = await Promise.all([
      getDocs(q),
      fetchCategoriesMap(userId),
    ]);

    // Sort in memory instead of using orderBy
    const budgets = querySnapshot.docs
      .map(docToBudget)
      .sort((a, b) => b.createdAt - a.createdAt);
    
    const enrichedBudgets = await Promise.all(
      budgets.map((b) => enrichBudget(b, categoriesMap, userId))
    );

    return enrichedBudgets;
  } catch (error) {
    console.error('[BudgetRepository] Failed to get active budgets:', error);
    // Return empty array instead of throwing to prevent app crash
    return [];
  }
};

export const getById = async (
  userId: string,
  id: string
): Promise<Budget | null> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    const data = docSnap.data();
    if (data.userId !== userId) {
      throw new Error('Unauthorized to access this budget');
    }

    const budget = docToBudget(docSnap);
    const categoriesMap = await fetchCategoriesMap(userId);
    return enrichBudget(budget, categoriesMap, userId);
  } catch (error) {
    throw new Error(`Failed to get budget: ${error}`);
  }
};

export const update = async (
  userId: string,
  id: string,
  updates: Partial<CreateBudgetInput>
): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error('Budget not found');
    }

    const data = docSnap.data();
    if (data.userId !== userId) {
      throw new Error('Unauthorized to update this budget');
    }

    // Sanitize updates
    const updateData: any = { updatedAt: Date.now() };
    
    if (updates.amount !== undefined) {
      updateData.amount = ensureNumber(updates.amount);
    }
    if (updates.period !== undefined) {
      updateData.period = updates.period;
    }
    if (updates.startDate !== undefined) {
      updateData.startDate = updates.startDate;
    }
    if (updates.endDate !== undefined) {
      updateData.endDate = updates.endDate;
    }
    if (updates.categoryId !== undefined) {
      updateData.categoryId = updates.categoryId;
    }
    if (updates.alertThreshold !== undefined) {
      updateData.alertThreshold = ensureNumber(updates.alertThreshold);
    }
    if (updates.isActive !== undefined) {
      updateData.isActive = updates.isActive;
    }

    await updateDoc(docRef, updateData);
  } catch (error) {
    throw new Error(`Failed to update budget: ${error}`);
  }
};

export const deleteBudget = async (
  userId: string,
  id: string
): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error('Budget not found');
    }

    const data = docSnap.data();
    if (data.userId !== userId) {
      throw new Error('Unauthorized to delete this budget');
    }

    await deleteDoc(docRef);
  } catch (error) {
    throw new Error(`Failed to delete budget: ${error}`);
  }
};

export const deactivate = async (
  userId: string,
  id: string
): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error('Budget not found');
    }

    const data = docSnap.data();
    if (data.userId !== userId) {
      throw new Error('Unauthorized to deactivate this budget');
    }

    await updateDoc(docRef, { isActive: false, updatedAt: Date.now() });
  } catch (error) {
    throw new Error(`Failed to deactivate budget: ${error}`);
  }
};

// Legacy calculateSpending function - returns simpler format
export const calculateSpending = async (
  userId: string,
  budgetId: string
): Promise<{
  budgetId: string;
  spent: number;
  remaining: number;
  percentage: number;
  isOverBudget: boolean;
  isNearLimit: boolean;
}> => {
  try {
    const budget = await getById(userId, budgetId);
    if (!budget) {
      throw new Error('Budget not found');
    }

    const spending = await calculateBudgetSpending(userId, budget);
    const alertThreshold = ensureNumber(budget.alertThreshold, 80);
    const isNearLimit = spending.percentageUsed >= alertThreshold && !spending.isOverBudget;

    return {
      budgetId,
      spent: spending.spent,
      remaining: spending.remaining,
      percentage: spending.percentageUsed,
      isOverBudget: spending.isOverBudget,
      isNearLimit,
    };
  } catch (error) {
    throw new Error(`Failed to calculate spending: ${error}`);
  }
};
