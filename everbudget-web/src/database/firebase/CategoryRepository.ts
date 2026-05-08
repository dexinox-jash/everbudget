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
import type { Category } from '@/types';

const COLLECTION_NAME = 'categories';

// Convert Firestore document to Category type
const docToCategory = (doc: any): Category => {
  const data = doc.data();
  return {
    id: doc.id,
    name: data.name,
    icon: data.icon,
    color: data.color,
    type: data.type,
    isDefault: data.isDefault || false,
    sortOrder: data.sortOrder || 0,
    createdAt: data.createdAt || 0,
  };
};

export interface CreateCategoryInput {
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
  isDefault?: boolean;
  sortOrder?: number;
}

export const create = async (
  userId: string,
  input: CreateCategoryInput
): Promise<Category> => {
  try {
    const now = Date.now();
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...input,
      userId,
      isDefault: input.isDefault || false,
      sortOrder: input.sortOrder || 0,
      createdAt: now,
    });

    return {
      id: docRef.id,
      name: input.name,
      icon: input.icon,
      color: input.color,
      type: input.type,
      isDefault: input.isDefault || false,
      sortOrder: input.sortOrder || 0,
      createdAt: now,
    };
  } catch (error) {
    throw new Error(`Failed to create category: ${error}`);
  }
};

export const getAll = async (userId: string): Promise<Category[]> => {
  try {
    // Simple query without orderBy to avoid composite index requirement
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId)
    );

    const querySnapshot = await getDocs(q);
    // Sort in memory
    return querySnapshot.docs
      .map(docToCategory)
      .sort((a, b) => {
        if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
        return a.name.localeCompare(b.name);
      });
  } catch (error) {
    console.error('[CategoryRepository] Failed to get categories:', error);
    return [];
  }
};

export const getByType = async (
  userId: string,
  type: 'income' | 'expense'
): Promise<Category[]> => {
  try {
    // Simple query without orderBy to avoid composite index requirement
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      where('type', '==', type)
    );

    const querySnapshot = await getDocs(q);
    // Sort in memory
    return querySnapshot.docs
      .map(docToCategory)
      .sort((a, b) => {
        if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
        return a.name.localeCompare(b.name);
      });
  } catch (error) {
    console.error('[CategoryRepository] Failed to get categories by type:', error);
    return [];
  }
};

export const getById = async (
  userId: string,
  id: string
): Promise<Category | null> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    const data = docSnap.data();
    if (data.userId !== userId) {
      throw new Error('Unauthorized to access this category');
    }

    return docToCategory(docSnap);
  } catch (error) {
    throw new Error(`Failed to get category: ${error}`);
  }
};

export const update = async (
  userId: string,
  id: string,
  updates: Partial<CreateCategoryInput>
): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error('Category not found');
    }

    const data = docSnap.data();
    if (data.userId !== userId) {
      throw new Error('Unauthorized to update this category');
    }

    if (data.isDefault && updates.name !== undefined) {
      throw new Error('Cannot update name of default category');
    }

    await updateDoc(docRef, updates);
  } catch (error) {
    throw new Error(`Failed to update category: ${error}`);
  }
};

export const deleteCategory = async (
  userId: string,
  id: string
): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error('Category not found');
    }

    const data = docSnap.data();
    if (data.userId !== userId) {
      throw new Error('Unauthorized to delete this category');
    }

    if (data.isDefault) {
      throw new Error('Cannot delete default category');
    }

    await deleteDoc(docRef);
  } catch (error) {
    throw new Error(`Failed to delete category: ${error}`);
  }
};
