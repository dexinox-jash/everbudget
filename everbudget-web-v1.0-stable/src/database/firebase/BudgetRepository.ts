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
  orderBy,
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
    const { start, end } = getPeriodDateRange(budget.period, budget.startDate);
    
    const q = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where('userId', '==', userId),
      where('categoryId', '==', budget.categoryId),
      where('type', '==', 'expense'),
      where('date', '>=', start),
      where('date', '<', end)
    );

    const querySnapshot = await getDocs(q);
    let spent = 0;

    querySnapshot.docs.forEach((doc) => {
      const data = doc.data();
      spent += data.amount;
    });

    const remaining = budget.amount - spent;
    const percentageUsed = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
    const isOverBudget = spent > budget.amount;

    return { spent, remaining, percentageUsed, isOverBudget };
  } catch (error) {
    // Return zero spending if calculation fails
    return { 
      spent: 0, 
      remaining: budget.amount, 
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
    amount: data.amount,
    period: data.period,
    startDate: data.startDate || 0,
    endDate: data.endDate || null,
    alertThreshold: data.alertThreshold || 80,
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
    const now = Date.now();
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...input,
      userId,
      alertThreshold: input.alertThreshold || 80,
      isActive: input.isActive !== false,
      endDate: input.endDate || null,
      createdAt: now,
      updatedAt: now,
    });

    return {
      id: docRef.id,
      categoryId: input.categoryId || null,
      amount: input.amount,
      period: input.period,
      startDate: input.startDate,
      endDate: input.endDate || null,
      alertThreshold: input.alertThreshold || 80,
      isActive: input.isActive !== false,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    throw new Error(`Failed to create budget: ${error}`);
  }
};

export const getAll = async (userId: string): Promise<Budget[]> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const [querySnapshot, categoriesMap] = await Promise.all([
      getDocs(q),
      fetchCategoriesMap(userId),
    ]);

    const budgets = querySnapshot.docs.map(docToBudget);
    const enrichedBudgets = await Promise.all(
      budgets.map((b) => enrichBudget(b, categoriesMap, userId))
    );

    return enrichedBudgets;
  } catch (error) {
    throw new Error(`Failed to get budgets: ${error}`);
  }
};

export const getActive = async (userId: string): Promise<Budget[]> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      where('isActive', '==', true),
      orderBy('createdAt', 'desc')
    );

    const [querySnapshot, categoriesMap] = await Promise.all([
      getDocs(q),
      fetchCategoriesMap(userId),
    ]);

    const budgets = querySnapshot.docs.map(docToBudget);
    const enrichedBudgets = await Promise.all(
      budgets.map((b) => enrichBudget(b, categoriesMap, userId))
    );

    return enrichedBudgets;
  } catch (error) {
    throw new Error(`Failed to get active budgets: ${error}`);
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

    const updateData: any = { ...updates, updatedAt: Date.now() };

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
    const isNearLimit = spending.percentageUsed >= budget.alertThreshold && !spending.isOverBudget;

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
