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
  Timestamp,
} from 'firebase/firestore';

// Import the types from types/index.ts
import type { Transaction, CreateTransactionInput } from '@/types';

const COLLECTION_NAME = 'transactions';

// Helper to convert Firestore Timestamp to number (milliseconds)
const convertTimestampToNumber = (timestamp: Timestamp | number | undefined): number => {
  if (!timestamp) return 0;
  if (timestamp instanceof Timestamp) {
    return timestamp.toMillis();
  }
  if (typeof timestamp === 'string') {
    const parsed = Date.parse(timestamp);
    return isNaN(parsed) ? 0 : parsed;
  }
  return timestamp;
};

// Helper to ensure numeric amount
const ensureNumber = (value: unknown): number => {
  if (typeof value === 'number' && !isNaN(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
};

// Helper to enrich transaction with category data
const enrichTransactionWithCategory = (
  transaction: Transaction,
  categoriesMap: Map<string, any>
): Transaction => {
  if (transaction.categoryId) {
    const category = categoriesMap.get(transaction.categoryId);
    if (category) {
      return {
        ...transaction,
        categoryName: category.name,
        categoryIcon: category.icon,
        categoryColor: category.color,
      };
    }
  }
  return transaction;
};

// Convert Firestore document to Transaction type
const docToTransaction = (doc: any): Transaction => {
  const data = doc.data();
  return {
    id: doc.id,
    amount: ensureNumber(data.amount),
    date: convertTimestampToNumber(data.date),
    categoryId: data.categoryId || null,
    categoryName: data.categoryName || undefined,
    categoryIcon: data.categoryIcon || undefined,
    categoryColor: data.categoryColor || undefined,
    description: data.description || null,
    note: data.note || null,
    type: data.type,
    source: data.source || 'manual',
    createdAt: convertTimestampToNumber(data.createdAt),
    updatedAt: convertTimestampToNumber(data.updatedAt),
  };
};

// Fetch all categories for a user to enrich transactions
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

export const create = async (
  userId: string,
  input: CreateTransactionInput
): Promise<Transaction> => {
  try {
    console.log('[TransactionRepository] Creating transaction for user:', userId, 'input:', input);
    
    // Validate and sanitize input
    const amount = ensureNumber(input.amount);
    if (amount <= 0) {
      throw new Error('Amount must be a positive number');
    }

    if (!input.categoryId) {
      throw new Error('Category is required');
    }

    const now = Date.now();
    const dataToSave = {
      amount,
      userId,
      type: input.type,
      categoryId: input.categoryId,
      description: input.description || null,
      note: input.note || null,
      date: input.date || now,
      source: input.source || 'manual',
      createdAt: now,
      updatedAt: now,
    };
    
    console.log('[TransactionRepository] Saving to Firestore:', dataToSave);
    const docRef = await addDoc(collection(db, COLLECTION_NAME), dataToSave);
    console.log('[TransactionRepository] Document created with ID:', docRef.id);

    return {
      id: docRef.id,
      amount,
      date: input.date || now,
      categoryId: input.categoryId || null,
      description: input.description || null,
      note: input.note || null,
      type: input.type,
      source: input.source || 'manual',
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    console.error('[TransactionRepository] Failed to create transaction:', error);
    throw new Error(`Failed to create transaction: ${error}`);
  }
};

export const getRecent = async (
  userId: string,
  limitCount: number = 10
): Promise<Transaction[]> => {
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

    // Sort in memory and limit
    return querySnapshot.docs
      .map(docToTransaction)
      .sort((a, b) => b.date - a.date)
      .slice(0, limitCount)
      .map((t) => enrichTransactionWithCategory(t, categoriesMap));
  } catch (error) {
    console.error('[TransactionRepository] Failed to get recent transactions:', error);
    return [];
  }
};

export const getByDateRange = async (
  userId: string,
  startDate: number,
  endDate: number
): Promise<Transaction[]> => {
  try {
    // Ensure inclusive date range by adjusting end date to end of day
    const inclusiveEndDate = new Date(endDate);
    inclusiveEndDate.setHours(23, 59, 59, 999);
    const endTime = inclusiveEndDate.getTime();

    // Simple query - just by userId, filter date in memory
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId)
    );

    const [querySnapshot, categoriesMap] = await Promise.all([
      getDocs(q),
      fetchCategoriesMap(userId),
    ]);

    // Filter by date in memory and sort
    return querySnapshot.docs
      .map(docToTransaction)
      .filter(t => t.date >= startDate && t.date <= endTime)
      .sort((a, b) => b.date - a.date)
      .map((t) => enrichTransactionWithCategory(t, categoriesMap));
  } catch (error) {
    console.error('[TransactionRepository] Failed to get transactions by date range:', error);
    return [];
  }
};

export const getById = async (
  userId: string,
  id: string
): Promise<Transaction | null> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    const data = docSnap.data();
    if (data.userId !== userId) {
      throw new Error('Unauthorized to access this transaction');
    }

    const transaction = docToTransaction(docSnap);
    const categoriesMap = await fetchCategoriesMap(userId);
    return enrichTransactionWithCategory(transaction, categoriesMap);
  } catch (error) {
    throw new Error(`Failed to get transaction: ${error}`);
  }
};

export const update = async (
  userId: string,
  id: string,
  updates: Partial<CreateTransactionInput>
): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error('Transaction not found');
    }

    const data = docSnap.data();
    if (data.userId !== userId) {
      throw new Error('Unauthorized to update this transaction');
    }

    const updateData: any = { updatedAt: Date.now() };

    // Sanitize updates
    if (updates.amount !== undefined) {
      const amount = ensureNumber(updates.amount);
      if (amount <= 0) {
        throw new Error('Amount must be a positive number');
      }
      updateData.amount = amount;
    }
    if (updates.type !== undefined) {
      updateData.type = updates.type;
    }
    if (updates.categoryId !== undefined) {
      updateData.categoryId = updates.categoryId;
    }
    if (updates.description !== undefined) {
      updateData.description = updates.description;
    }
    if (updates.note !== undefined) {
      updateData.note = updates.note;
    }
    if (updates.date !== undefined) {
      updateData.date = updates.date;
    }
    if (updates.source !== undefined) {
      updateData.source = updates.source;
    }

    await updateDoc(docRef, updateData);
  } catch (error) {
    throw new Error(`Failed to update transaction: ${error}`);
  }
};

export const deleteTransaction = async (
  userId: string,
  id: string
): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error('Transaction not found');
    }

    const data = docSnap.data();
    if (data.userId !== userId) {
      throw new Error('Unauthorized to delete this transaction');
    }

    await deleteDoc(docRef);
  } catch (error) {
    throw new Error(`Failed to delete transaction: ${error}`);
  }
};

export const getBalance = async (userId: string): Promise<{ income: number; expense: number; balance: number }> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId)
    );

    const querySnapshot = await getDocs(q);
    let income = 0;
    let expense = 0;

    querySnapshot.docs.forEach((doc) => {
      const data = doc.data();
      const amount = ensureNumber(data.amount);
      if (data.type === 'income') {
        income += amount;
      } else if (data.type === 'expense') {
        expense += amount;
      }
    });

    return { income, expense, balance: income - expense };
  } catch (error) {
    throw new Error(`Failed to calculate balance: ${error}`);
  }
};

export const getMonthlyStats = async (
  userId: string,
  months: number = 6
): Promise<import('@/types').MonthlyStats[]> => {
  try {
    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months + 1);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);
    const startTime = startDate.getTime();

    // Simple query - just by userId, filter date in memory
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId)
    );

    const querySnapshot = await getDocs(q);
    const statsMap = new Map<string, { income: number; expense: number }>();

    querySnapshot.docs.forEach((doc) => {
      const data = doc.data();
      const dateValue = data.date;
      const date = dateValue instanceof Timestamp ? dateValue.toDate() : new Date(dateValue);
      
      // Filter by date in memory to avoid composite index
      if (date.getTime() < startTime) return;
      
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      if (!statsMap.has(monthKey)) {
        statsMap.set(monthKey, { income: 0, expense: 0 });
      }

      const monthStats = statsMap.get(monthKey)!;
      const amount = ensureNumber(data.amount);
      if (data.type === 'income') {
        monthStats.income += amount;
      } else if (data.type === 'expense') {
        monthStats.expense += amount;
      }
    });

    // Build result array in correct order (oldest to newest)
    const result: import('@/types').MonthlyStats[] = [];
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(endDate.getFullYear(), endDate.getMonth() - i, 1);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthStats = statsMap.get(monthKey) || { income: 0, expense: 0 };
      
      // Format month as "Jan 24" style
      const displayMonth = date.toLocaleString('default', { month: 'short', year: '2-digit' });

      result.push({
        month: displayMonth,
        income: monthStats.income,
        expense: monthStats.expense,
        balance: monthStats.income - monthStats.expense,
      });
    }

    return result;
  } catch (error) {
    console.error('[TransactionRepository] Failed to get monthly stats:', error);
    return [];
  }
};

export const search = async (
  userId: string,
  searchQuery: string
): Promise<Transaction[]> => {
  try {
    // Query without orderBy to avoid composite index requirement
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId)
    );

    const [querySnapshot, categoriesMap] = await Promise.all([
      getDocs(q),
      fetchCategoriesMap(userId),
    ]);

    const lowerQuery = searchQuery.toLowerCase().trim();

    // Sort in memory and filter
    return querySnapshot.docs
      .map(docToTransaction)
      .sort((a, b) => b.date - a.date)
      .map((t) => enrichTransactionWithCategory(t, categoriesMap))
      .filter(
        (transaction) =>
          (transaction.description && transaction.description.toLowerCase().includes(lowerQuery)) ||
          (transaction.note && transaction.note.toLowerCase().includes(lowerQuery)) ||
          (transaction.categoryName && transaction.categoryName.toLowerCase().includes(lowerQuery))
      );
  } catch (error) {
    console.error('[TransactionRepository] Failed to search transactions:', error);
    return [];
  }
};

// Get all transactions for a user
export const getAll = async (
  userId: string
): Promise<Transaction[]> => {
  try {
    // Query without orderBy to avoid composite index requirement
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId)
    );

    const [querySnapshot, categoriesMap] = await Promise.all([
      getDocs(q),
      fetchCategoriesMap(userId),
    ]);

    // Sort in memory
    return querySnapshot.docs
      .map(docToTransaction)
      .sort((a, b) => b.date - a.date)
      .map((t) => enrichTransactionWithCategory(t, categoriesMap));
  } catch (error) {
    console.error('[TransactionRepository] Failed to get all transactions:', error);
    return [];
  }
};
