/**
 * 💸 Transaction Repository (Web)
 * Clean data access for transactions using localStorage
 * Web Version - No Receipt/Camera Features
 */

import { database } from '../Database';

export interface Transaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  categoryId: string | null;
  categoryName?: string;
  categoryIcon?: string;
  categoryColor?: string;
  description: string | null;
  note: string | null;
  date: number;
  source: string;
  createdAt: number;
  updatedAt: number;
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

export interface UpdateTransactionInput {
  amount?: number;
  type?: 'income' | 'expense';
  categoryId?: string | null;
  description?: string | null;
  note?: string | null;
  date?: number;
}

export interface TransactionFilter {
  startDate?: number;
  endDate?: number;
  type?: 'income' | 'expense';
  categoryId?: string;
  limit?: number;
  offset?: number;
}

export interface MonthlyStats {
  month: string;
  income: number;
  expense: number;
  balance: number;
}

class TransactionRepository {
  async create(input: CreateTransactionInput): Promise<Transaction> {
    if (typeof input.amount !== 'number' || isNaN(input.amount) || input.amount <= 0) {
      throw new Error('Amount must be a positive number');
    }
    if (!input.type || !['income', 'expense'].includes(input.type)) {
      throw new Error('Type must be "income" or "expense"');
    }
    if (!input.date || typeof input.date !== 'number') {
      throw new Error('Date is required');
    }

    const id = `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const now = Date.now();

    let categoryName: string | undefined;
    let categoryIcon: string | undefined;
    let categoryColor: string | undefined;

    if (input.categoryId) {
      const { categoryRepository } = await import('./CategoryRepository');
      const category = await categoryRepository.getById(input.categoryId);
      if (category) {
        categoryName = category.name;
        categoryIcon = category.icon;
        categoryColor = category.color;
      }
    }

    const transaction: Transaction = {
      id,
      amount: input.amount,
      type: input.type,
      categoryId: input.categoryId ?? null,
      categoryName,
      categoryIcon,
      categoryColor,
      description: input.description?.trim() ?? null,
      note: input.note?.trim() ?? null,
      date: input.date,
      source: input.source?.trim() || 'manual',
      createdAt: now,
      updatedAt: now,
    };

    const transactions = database.getTransactions();
    transactions.push(transaction);
    database.saveTransactions(transactions);

    return transaction;
  }

  async getById(id: string): Promise<Transaction | null> {
    const transactions = database.getTransactions();
    return transactions.find(t => t.id === id) || null;
  }

  async getAll(filter: TransactionFilter = {}): Promise<Transaction[]> {
    let transactions = database.getTransactions();

    if (filter.startDate !== undefined) {
      transactions = transactions.filter(t => t.date >= filter.startDate!);
    }
    if (filter.endDate !== undefined) {
      transactions = transactions.filter(t => t.date <= filter.endDate!);
    }
    if (filter.type) {
      transactions = transactions.filter(t => t.type === filter.type);
    }
    if (filter.categoryId !== undefined) {
      transactions = transactions.filter(t => t.categoryId === filter.categoryId);
    }

    transactions.sort((a, b) => b.date - a.date);

    let result = transactions;
    if (filter.offset !== undefined && filter.offset >= 0) {
      result = result.slice(filter.offset);
    }
    if (filter.limit !== undefined && filter.limit > 0) {
      result = result.slice(0, filter.limit);
    }

    return result;
  }

  async getRecent(limit: number = 10): Promise<Transaction[]> {
    return this.getAll({ limit });
  }

  async update(id: string, updates: UpdateTransactionInput): Promise<boolean> {
    const transactions = database.getTransactions();
    const index = transactions.findIndex(t => t.id === id);
    
    if (index === -1) return false;

    const transaction = transactions[index];

    if (updates.hasOwnProperty('amount')) {
      if (typeof updates.amount !== 'number' || isNaN(updates.amount) || updates.amount <= 0) {
        throw new Error('Amount must be a positive number');
      }
      transaction.amount = updates.amount;
    }
    if (updates.hasOwnProperty('type')) {
      if (!updates.type || !['income', 'expense'].includes(updates.type)) {
        throw new Error('Type must be "income" or "expense"');
      }
      transaction.type = updates.type;
    }
    if (updates.hasOwnProperty('categoryId')) {
      transaction.categoryId = updates.categoryId ?? null;
      if (updates.categoryId) {
        const { categoryRepository } = await import('./CategoryRepository');
        const category = await categoryRepository.getById(updates.categoryId);
        if (category) {
          transaction.categoryName = category.name;
          transaction.categoryIcon = category.icon;
          transaction.categoryColor = category.color;
        }
      } else {
        transaction.categoryName = undefined;
        transaction.categoryIcon = undefined;
        transaction.categoryColor = undefined;
      }
    }
    if (updates.hasOwnProperty('description')) {
      transaction.description = updates.description?.trim() ?? null;
    }
    if (updates.hasOwnProperty('note')) {
      transaction.note = updates.note?.trim() ?? null;
    }
    if (updates.hasOwnProperty('date')) {
      if (!updates.date || typeof updates.date !== 'number') {
        throw new Error('Date must be a valid timestamp');
      }
      transaction.date = updates.date;
    }

    transaction.updatedAt = Date.now();
    database.saveTransactions(transactions);
    return true;
  }

  async delete(id: string): Promise<boolean> {
    const transactions = database.getTransactions();
    const filtered = transactions.filter(t => t.id !== id);
    
    if (filtered.length === transactions.length) return false;
    
    database.saveTransactions(filtered);
    return true;
  }

  async deleteAll(): Promise<void> {
    database.saveTransactions([]);
  }

  async getBalance(): Promise<{ income: number; expense: number; balance: number }> {
    const transactions = database.getTransactions();
    
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return { income, expense, balance: income - expense };
  }

  async getMonthlyStats(months: number = 6): Promise<MonthlyStats[]> {
    const transactions = database.getTransactions();
    const now = new Date();
    const stats: MonthlyStats[] = [];

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth();
      const displayMonth = date.toLocaleString('default', { month: 'short', year: '2-digit' });

      const monthStart = new Date(year, month, 1).getTime();
      const monthEnd = new Date(year, month + 1, 0, 23, 59, 59, 999).getTime();

      const monthTransactions = transactions.filter(t => t.date >= monthStart && t.date <= monthEnd);
      
      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const expense = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      stats.push({
        month: displayMonth,
        income,
        expense,
        balance: income - expense,
      });
    }

    return stats;
  }

  async getSpendingByCategory(
    startDate?: number, 
    endDate?: number
  ): Promise<{ 
    categoryId: string; 
    categoryName: string; 
    categoryIcon: string; 
    categoryColor: string; 
    total: number; 
    percentage: number;
    transactionCount: number;
  }[]> {
    const transactions = database.getTransactions();
    const { categoryRepository } = await import('./CategoryRepository');
    const categories = await categoryRepository.getByType('expense');

    let filteredTransactions = transactions.filter(t => t.type === 'expense');
    if (startDate !== undefined) {
      filteredTransactions = filteredTransactions.filter(t => t.date >= startDate);
    }
    if (endDate !== undefined) {
      filteredTransactions = filteredTransactions.filter(t => t.date <= endDate);
    }

    const spendingByCategory = new Map<string, { total: number; count: number }>();
    
    for (const transaction of filteredTransactions) {
      const catId = transaction.categoryId || 'uncategorized';
      const current = spendingByCategory.get(catId) || { total: 0, count: 0 };
      spendingByCategory.set(catId, {
        total: current.total + transaction.amount,
        count: current.count + 1,
      });
    }

    const totalSpent = Array.from(spendingByCategory.values()).reduce((sum, s) => sum + s.total, 0);

    const result = categories
      .filter(cat => spendingByCategory.has(cat.id))
      .map(cat => {
        const spending = spendingByCategory.get(cat.id)!;
        return {
          categoryId: cat.id,
          categoryName: cat.name,
          categoryIcon: cat.icon,
          categoryColor: cat.color,
          total: spending.total,
          percentage: totalSpent > 0 ? Math.round((spending.total / totalSpent) * 100) : 0,
          transactionCount: spending.count,
        };
      })
      .sort((a, b) => b.total - a.total);

    return result;
  }

  async search(query: string): Promise<Transaction[]> {
    if (!query?.trim()) {
      return this.getRecent(50);
    }

    const transactions = database.getTransactions();
    const searchTerm = query.toLowerCase().trim();

    return transactions
      .filter(t => 
        (t.description && t.description.toLowerCase().includes(searchTerm)) ||
        (t.note && t.note.toLowerCase().includes(searchTerm)) ||
        (t.categoryName && t.categoryName.toLowerCase().includes(searchTerm))
      )
      .sort((a, b) => b.date - a.date)
      .slice(0, 100);
  }

  async getByCategoryId(categoryId: string): Promise<Transaction[]> {
    return this.getAll({ categoryId });
  }

  // Analytics methods for AI insights
  async getDailySpending(days: number = 30): Promise<Array<{ date: string; amount: number }>> {
    const transactions = database.getTransactions();
    const now = Date.now();
    const startDate = now - days * 24 * 60 * 60 * 1000;
    
    const dailySpending = new Map<string, number>();
    
    transactions
      .filter(t => t.type === 'expense' && t.date >= startDate)
      .forEach(t => {
        const date = new Date(t.date).toISOString().split('T')[0];
        dailySpending.set(date, (dailySpending.get(date) || 0) + t.amount);
      });

    return Array.from(dailySpending.entries())
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async getAverageTransactionSize(): Promise<{ income: number; expense: number }> {
    const transactions = database.getTransactions();
    
    const incomeTransactions = transactions.filter(t => t.type === 'income');
    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    
    return {
      income: incomeTransactions.length > 0 
        ? incomeTransactions.reduce((sum, t) => sum + t.amount, 0) / incomeTransactions.length 
        : 0,
      expense: expenseTransactions.length > 0 
        ? expenseTransactions.reduce((sum, t) => sum + t.amount, 0) / expenseTransactions.length 
        : 0,
    };
  }
}

export const transactionRepository = new TransactionRepository();
