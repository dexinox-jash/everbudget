/**
 * 🏷️ Category Repository (Web)
 * Clean data access for categories using localStorage
 */

import { database } from '../Database';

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

export interface CreateCategoryInput {
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
}

export interface UpdateCategoryInput {
  name?: string;
  icon?: string;
  color?: string;
  type?: 'income' | 'expense';
}

class CategoryRepository {
  async getAll(): Promise<Category[]> {
    return database.getCategories();
  }

  async getByType(type: 'income' | 'expense'): Promise<Category[]> {
    const categories = database.getCategories();
    return categories.filter(c => c.type === type);
  }

  async getById(id: string): Promise<Category | null> {
    const categories = database.getCategories();
    return categories.find(c => c.id === id) || null;
  }

  async create(input: CreateCategoryInput): Promise<Category> {
    // Validate required fields
    if (!input.name?.trim()) {
      throw new Error('Category name is required');
    }
    if (!input.icon?.trim()) {
      throw new Error('Category icon is required');
    }
    if (!input.color?.trim()) {
      throw new Error('Category color is required');
    }
    if (!input.type || !['income', 'expense'].includes(input.type)) {
      throw new Error('Category type must be "income" or "expense"');
    }

    const id = `cat_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const now = Date.now();

    const category: Category = {
      id,
      name: input.name.trim(),
      icon: input.icon,
      color: input.color,
      type: input.type,
      isDefault: false,
      sortOrder: 999,
      createdAt: now,
    };

    const categories = database.getCategories();
    categories.push(category);
    database.saveCategories(categories);

    return category;
  }

  async update(id: string, updates: UpdateCategoryInput): Promise<boolean> {
    const categories = database.getCategories();
    const index = categories.findIndex(c => c.id === id);
    
    if (index === -1) return false;

    const category = categories[index];

    if (updates.hasOwnProperty('name')) {
      const name = updates.name?.trim();
      if (!name) {
        throw new Error('Category name cannot be empty');
      }
      category.name = name;
    }
    if (updates.hasOwnProperty('icon')) {
      if (!updates.icon?.trim()) {
        throw new Error('Category icon cannot be empty');
      }
      category.icon = updates.icon;
    }
    if (updates.hasOwnProperty('color')) {
      if (!updates.color?.trim()) {
        throw new Error('Category color cannot be empty');
      }
      category.color = updates.color;
    }
    if (updates.hasOwnProperty('type')) {
      if (!updates.type || !['income', 'expense'].includes(updates.type)) {
        throw new Error('Category type must be "income" or "expense"');
      }
      category.type = updates.type;
    }

    database.saveCategories(categories);
    return true;
  }

  async delete(id: string): Promise<{ success: boolean; reason?: string }> {
    const categories = database.getCategories();
    const category = categories.find(c => c.id === id);
    
    if (!category) {
      return { success: false, reason: 'Category not found' };
    }
    
    if (category.isDefault) {
      return { success: false, reason: 'Cannot delete default categories' };
    }

    const filtered = categories.filter(c => c.id !== id);
    database.saveCategories(filtered);

    return { success: true };
  }

  async getExpenseCategoriesWithStats(): Promise<(Category & { totalSpent: number; transactionCount: number })[]> {
    const categories = await this.getByType('expense');
    const { transactionRepository } = await import('./TransactionRepository');
    const transactions = await transactionRepository.getAll();

    return categories.map(cat => {
      const catTransactions = transactions.filter(t => t.categoryId === cat.id && t.type === 'expense');
      const totalSpent = catTransactions.reduce((sum, t) => sum + t.amount, 0);
      return {
        ...cat,
        totalSpent,
        transactionCount: catTransactions.length,
      };
    }).sort((a, b) => b.totalSpent - a.totalSpent);
  }

  async existsByName(name: string, type?: 'income' | 'expense'): Promise<boolean> {
    const categories = database.getCategories();
    return categories.some(c => {
      const nameMatch = c.name.toLowerCase() === name.trim().toLowerCase();
      return type ? (nameMatch && c.type === type) : nameMatch;
    });
  }
}

export const categoryRepository = new CategoryRepository();
