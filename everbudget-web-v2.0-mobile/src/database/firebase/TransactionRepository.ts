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
  limit,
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
  return timestamp;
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
    amount: data.amount,
    date: convertTimestampToNumber(data.date),
    categoryId: data.categoryId || null,
    description: data.description || null,
    note: data.note || null,
    type: data.type,
    source: data.source,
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
    const now = Date.now();
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...input,
      userId,
      date: input.date,
      createdAt: now,
      updatedAt: now,
    });

    return {
      id: docRef.id,
      amount: input.amount,
      date: input.date,
      categoryId: input.categoryId || null,
      description: input.description || null,
      note: input.note || null,
      type: input.type,
      source: input.source || 'manual',
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    throw new Error(`Failed to create transaction: ${error}`);
  }
};

export const getRecent = async (
  userId: string,
  limitCount: number = 10
): Promise<Transaction[]> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('date', 'desc'),
      limit(limitCount)
    );

    const [querySnapshot, categoriesMap] = await Promise.all([
      getDocs(q),
      fetchCategoriesMap(userId),
    ]);

    return querySnapshot.docs
      .map(docToTransaction)
      .map((t) => enrichTransactionWithCategory(t, categoriesMap));
  } catch (error) {
    throw new Error(`Failed to get recent transactions: ${error}`);
  }
};

export const getByDateRange = async (
  userId: string,
  startDate: number,
  endDate: number
): Promise<Transaction[]> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      where('date', '>=', startDate),
      where('date', '<=', endDate),
      orderBy('date', 'desc')
    );

    const [querySnapshot, categoriesMap] = await Promise.all([
      getDocs(q),
      fetchCategoriesMap(userId),
    ]);

    return querySnapshot.docs
      .map(docToTransaction)
      .map((t) => enrichTransactionWithCategory(t, categoriesMap));
  } catch (error) {
    throw new Error(`Failed to get transactions by date range: ${error}`);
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

    const updateData: any = { ...updates, updatedAt: Date.now() };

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
      if (data.type === 'income') {
        income += data.amount;
      } else {
        expense += data.amount;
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
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months + 1);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);

    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      where('date', '>=', startDate.getTime()),
      orderBy('date', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const statsMap = new Map<string, { income: number; expense: number }>();

    querySnapshot.docs.forEach((doc) => {
      const data = doc.data();
      const date = data.date instanceof Timestamp ? data.date.toDate() : new Date(data.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      if (!statsMap.has(monthKey)) {
        statsMap.set(monthKey, { income: 0, expense: 0 });
      }

      const monthStats = statsMap.get(monthKey)!;
      if (data.type === 'income') {
        monthStats.income += data.amount;
      } else {
        monthStats.expense += data.amount;
      }
    });

    const result: import('@/types').MonthlyStats[] = [];
    for (let i = 0; i < months; i++) {
      const date = new Date(endDate.getFullYear(), endDate.getMonth() - i, 1);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthStats = statsMap.get(monthKey) || { income: 0, expense: 0 };

      result.push({
        month: monthKey,
        income: monthStats.income,
        expense: monthStats.expense,
        balance: monthStats.income - monthStats.expense,
      });
    }

    return result.reverse();
  } catch (error) {
    throw new Error(`Failed to get monthly stats: ${error}`);
  }
};

export const search = async (
  userId: string,
  searchQuery: string
): Promise<Transaction[]> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );

    const [querySnapshot, categoriesMap] = await Promise.all([
      getDocs(q),
      fetchCategoriesMap(userId),
    ]);

    const lowerQuery = searchQuery.toLowerCase();

    return querySnapshot.docs
      .map(docToTransaction)
      .map((t) => enrichTransactionWithCategory(t, categoriesMap))
      .filter(
        (transaction) =>
          (transaction.description && transaction.description.toLowerCase().includes(lowerQuery)) ||
          (transaction.note && transaction.note.toLowerCase().includes(lowerQuery)) ||
          (transaction.categoryName && transaction.categoryName.toLowerCase().includes(lowerQuery))
      );
  } catch (error) {
    throw new Error(`Failed to search transactions: ${error}`);
  }
};
