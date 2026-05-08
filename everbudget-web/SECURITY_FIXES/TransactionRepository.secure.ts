/**
 * 🔒 Secure Transaction Repository
 * Enhanced with input validation, sanitization, and security controls
 */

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
import type { Transaction, CreateTransactionInput } from '@/types';
import {
  sanitizeInput,
  sanitizeFirestorePath,
  validateAmount,
  validateStringLength,
} from './securityUtils';

const COLLECTION_NAME = 'transactions';

// ============================================
// HELPERS
// ============================================

const convertTimestampToNumber = (timestamp: Timestamp | number | undefined): number => {
  if (!timestamp) return 0;
  if (timestamp instanceof Timestamp) {
    return timestamp.toMillis();
  }
  return timestamp;
};

const enrichTransactionWithCategory = (
  transaction: Transaction,
  categoriesMap: Map<string, any>
): Transaction => {
  if (transaction.categoryId) {
    const category = categoriesMap.get(transaction.categoryId);
    if (category) {
      return {
        ...transaction,
        categoryName: sanitizeInput(category.name),
        categoryIcon: category.icon,
        categoryColor: category.color,
      };
    }
  }
  return transaction;
};

const docToTransaction = (doc: any): Transaction => {
  const data = doc.data();
  return {
    id: doc.id,
    amount: data.amount,
    date: convertTimestampToNumber(data.date),
    categoryId: data.categoryId || null,
    description: sanitizeInput(data.description || ''),
    note: sanitizeInput(data.note || ''),
    type: data.type,
    source: data.source,
    createdAt: convertTimestampToNumber(data.createdAt),
    updatedAt: convertTimestampToNumber(data.updatedAt),
  };
};

const fetchCategoriesMap = async (userId: string): Promise<Map<string, any>> => {
  const sanitizedUserId = sanitizeFirestorePath(userId);
  const categoriesQuery = query(
    collection(db, 'categories'),
    where('userId', '==', sanitizedUserId)
  );
  const categoriesSnapshot = await getDocs(categoriesQuery);
  const categoriesMap = new Map();
  categoriesSnapshot.docs.forEach((catDoc) => {
    categoriesMap.set(catDoc.id, { id: catDoc.id, ...catDoc.data() });
  });
  return categoriesMap;
};

// ============================================
// CRUD OPERATIONS
// ============================================

export const create = async (
  userId: string,
  input: CreateTransactionInput
): Promise<Transaction> => {
  try {
    // Validate userId
    const sanitizedUserId = sanitizeFirestorePath(userId);
    if (!sanitizedUserId) {
      throw new Error('Invalid user ID');
    }
    
    // Validate amount
    const amountValidation = validateAmount(input.amount);
    if (!amountValidation.valid) {
      throw new Error(amountValidation.error);
    }
    
    // Validate description length
    if (input.description) {
      const descValidation = validateStringLength(input.description, 'description');
      if (!descValidation.valid) {
        throw new Error(descValidation.error);
      }
    }
    
    // Validate note length
    if (input.note) {
      const noteValidation = validateStringLength(input.note, 'note');
      if (!noteValidation.valid) {
        throw new Error(noteValidation.error);
      }
    }
    
    // Sanitize all inputs before storing
    const sanitizedInput = {
      amount: input.amount,
      date: input.date,
      type: input.type,
      categoryId: input.categoryId ? sanitizeFirestorePath(input.categoryId) : null,
      description: sanitizeInput(input.description || '').slice(0, 500),
      note: sanitizeInput(input.note || '').slice(0, 1000),
      source: ['manual', 'import', 'recurring'].includes(input.source || '') 
        ? input.source 
        : 'manual',
    };
    
    const now = Date.now();
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...sanitizedInput,
      userId: sanitizedUserId,
      createdAt: now,
      updatedAt: now,
    });

    return {
      id: docRef.id,
      amount: sanitizedInput.amount,
      date: sanitizedInput.date,
      categoryId: sanitizedInput.categoryId,
      description: sanitizedInput.description,
      note: sanitizedInput.note,
      type: sanitizedInput.type,
      source: sanitizedInput.source,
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
    const sanitizedUserId = sanitizeFirestorePath(userId);
    const safeLimit = Math.min(Math.max(1, limitCount), 100); // Clamp between 1-100
    
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', sanitizedUserId),
      orderBy('date', 'desc'),
      limit(safeLimit)
    );

    const [querySnapshot, categoriesMap] = await Promise.all([
      getDocs(q),
      fetchCategoriesMap(sanitizedUserId),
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
    const sanitizedUserId = sanitizeFirestorePath(userId);
    
    // Validate date range
    if (!Number.isFinite(startDate) || !Number.isFinite(endDate)) {
      throw new Error('Invalid date range');
    }
    
    if (startDate > endDate) {
      throw new Error('Start date cannot be after end date');
    }
    
    // Limit date range to prevent excessive queries (max 2 years)
    const maxRange = 2 * 365 * 24 * 60 * 60 * 1000; // 2 years in ms
    if (endDate - startDate > maxRange) {
      throw new Error('Date range cannot exceed 2 years');
    }

    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', sanitizedUserId),
      where('date', '>=', startDate),
      where('date', '<=', endDate),
      orderBy('date', 'desc')
    );

    const [querySnapshot, categoriesMap] = await Promise.all([
      getDocs(q),
      fetchCategoriesMap(sanitizedUserId),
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
    const sanitizedUserId = sanitizeFirestorePath(userId);
    const sanitizedId = sanitizeFirestorePath(id);
    
    const docRef = doc(db, COLLECTION_NAME, sanitizedId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    const data = docSnap.data();
    if (data.userId !== sanitizedUserId) {
      throw new Error('Unauthorized to access this transaction');
    }

    const transaction = docToTransaction(docSnap);
    const categoriesMap = await fetchCategoriesMap(sanitizedUserId);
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
    const sanitizedUserId = sanitizeFirestorePath(userId);
    const sanitizedId = sanitizeFirestorePath(id);
    
    const docRef = doc(db, COLLECTION_NAME, sanitizedId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error('Transaction not found');
    }

    const data = docSnap.data();
    if (data.userId !== sanitizedUserId) {
      throw new Error('Unauthorized to update this transaction');
    }

    // Validate and sanitize updates
    const updateData: Record<string, any> = { updatedAt: Date.now() };
    
    if (updates.amount !== undefined) {
      const validation = validateAmount(updates.amount);
      if (!validation.valid) {
        throw new Error(validation.error);
      }
      updateData.amount = updates.amount;
    }
    
    if (updates.description !== undefined) {
      const validation = validateStringLength(updates.description, 'description');
      if (!validation.valid) {
        throw new Error(validation.error);
      }
      updateData.description = sanitizeInput(updates.description).slice(0, 500);
    }
    
    if (updates.note !== undefined) {
      const validation = validateStringLength(updates.note, 'note');
      if (!validation.valid) {
        throw new Error(validation.error);
      }
      updateData.note = sanitizeInput(updates.note).slice(0, 1000);
    }
    
    if (updates.categoryId !== undefined) {
      updateData.categoryId = updates.categoryId 
        ? sanitizeFirestorePath(updates.categoryId) 
        : null;
    }
    
    if (updates.date !== undefined) {
      if (!Number.isFinite(updates.date)) {
        throw new Error('Invalid date');
      }
      updateData.date = updates.date;
    }
    
    if (updates.type !== undefined) {
      if (!['income', 'expense'].includes(updates.type)) {
        throw new Error('Invalid transaction type');
      }
      updateData.type = updates.type;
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
    const sanitizedUserId = sanitizeFirestorePath(userId);
    const sanitizedId = sanitizeFirestorePath(id);
    
    const docRef = doc(db, COLLECTION_NAME, sanitizedId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error('Transaction not found');
    }

    const data = docSnap.data();
    if (data.userId !== sanitizedUserId) {
      throw new Error('Unauthorized to delete this transaction');
    }

    await deleteDoc(docRef);
  } catch (error) {
    throw new Error(`Failed to delete transaction: ${error}`);
  }
};

export const getBalance = async (userId: string): Promise<{ income: number; expense: number; balance: number }> => {
  try {
    const sanitizedUserId = sanitizeFirestorePath(userId);
    
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', sanitizedUserId)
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

export const search = async (
  userId: string,
  searchQuery: string
): Promise<Transaction[]> => {
  try {
    const sanitizedUserId = sanitizeFirestorePath(userId);
    
    // Sanitize and validate search query
    const sanitizedQuery = sanitizeInput(searchQuery).slice(0, 100);
    if (!sanitizedQuery || sanitizedQuery.length < 1) {
      return [];
    }
    
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', sanitizedUserId),
      orderBy('date', 'desc')
    );

    const [querySnapshot, categoriesMap] = await Promise.all([
      getDocs(q),
      fetchCategoriesMap(sanitizedUserId),
    ]);

    const lowerQuery = sanitizedQuery.toLowerCase();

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
