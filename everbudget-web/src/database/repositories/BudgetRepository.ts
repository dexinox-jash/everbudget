/**
 * 🎯 Budget Repository (Web)
 * Clean data access for budgets using localStorage
 */

import { database } from '../Database';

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
}

export interface CreateBudgetInput {
  categoryId?: string;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: number;
  endDate?: number;
  alertThreshold?: number;
}

export interface UpdateBudgetInput {
  categoryId?: string | null;
  amount?: number;
  period?: 'weekly' | 'monthly' | 'yearly';
  startDate?: number;
  endDate?: number | null;
  alertThreshold?: number;
}

class BudgetRepository {
  async create(input: CreateBudgetInput): Promise<Budget> {
    // Validate required fields
    if (typeof input.amount !== 'number' || isNaN(input.amount) || input.amount <= 0) {
      throw new Error('Budget amount must be a positive number');
    }
    if (!input.period || !['weekly', 'monthly', 'yearly'].includes(input.period)) {
      throw new Error('Period must be "weekly", "monthly", or "yearly"');
    }
    if (!input.startDate || typeof input.startDate !== 'number') {
      throw new Error('Start date is required');
    }
    if (input.alertThreshold !== undefined && (input.alertThreshold < 0 || input.alertThreshold > 1)) {
      throw new Error('Alert threshold must be between 0 and 1');
    }

    const id = `bgt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const now = Date.now();

    // Get category info if provided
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

    const budget: Budget = {
      id,
      categoryId: input.categoryId ?? null,
      categoryName,
      categoryIcon,
      categoryColor,
      amount: input.amount,
      period: input.period,
      startDate: input.startDate,
      endDate: input.endDate ?? null,
      alertThreshold: input.alertThreshold ?? 0.8,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    const budgets = database.getBudgets();
    budgets.push(budget);
    database.saveBudgets(budgets);

    return this.calculateBudgetStats(budget);
  }

  async getById(id: string): Promise<Budget | null> {
    const budgets = database.getBudgets();
    const budget = budgets.find(b => b.id === id);
    if (!budget) return null;
    return this.calculateBudgetStats(budget);
  }

  async getAllActive(): Promise<Budget[]> {
    const budgets = database.getBudgets();
    const activeBudgets = budgets.filter(b => b.isActive);
    return Promise.all(activeBudgets.map(b => this.calculateBudgetStats(b)));
  }

  async update(id: string, updates: UpdateBudgetInput): Promise<boolean> {
    const budgets = database.getBudgets();
    const index = budgets.findIndex(b => b.id === id);
    
    if (index === -1) return false;

    const budget = budgets[index];

    if (updates.hasOwnProperty('categoryId')) {
      budget.categoryId = updates.categoryId ?? null;
      if (updates.categoryId) {
        const { categoryRepository } = await import('./CategoryRepository');
        const category = await categoryRepository.getById(updates.categoryId);
        if (category) {
          budget.categoryName = category.name;
          budget.categoryIcon = category.icon;
          budget.categoryColor = category.color;
        }
      } else {
        budget.categoryName = undefined;
        budget.categoryIcon = undefined;
        budget.categoryColor = undefined;
      }
    }
    if (updates.hasOwnProperty('amount')) {
      if (typeof updates.amount !== 'number' || isNaN(updates.amount) || updates.amount <= 0) {
        throw new Error('Amount must be a positive number');
      }
      budget.amount = updates.amount;
    }
    if (updates.hasOwnProperty('period')) {
      if (!updates.period || !['weekly', 'monthly', 'yearly'].includes(updates.period)) {
        throw new Error('Period must be "weekly", "monthly", or "yearly"');
      }
      budget.period = updates.period;
    }
    if (updates.hasOwnProperty('startDate')) {
      if (!updates.startDate || typeof updates.startDate !== 'number') {
        throw new Error('Start date must be a valid timestamp');
      }
      budget.startDate = updates.startDate;
    }
    if (updates.hasOwnProperty('endDate')) {
      budget.endDate = updates.endDate ?? null;
    }
    if (updates.hasOwnProperty('alertThreshold')) {
      if (updates.alertThreshold === undefined || updates.alertThreshold < 0 || updates.alertThreshold > 1) {
        throw new Error('Alert threshold must be between 0 and 1');
      }
      budget.alertThreshold = updates.alertThreshold;
    }

    budget.updatedAt = Date.now();
    database.saveBudgets(budgets);
    return true;
  }

  async delete(id: string): Promise<boolean> {
    const budgets = database.getBudgets();
    const filtered = budgets.filter(b => b.id !== id);
    
    if (filtered.length === budgets.length) return false;
    
    database.saveBudgets(filtered);
    return true;
  }

  async deactivate(id: string): Promise<boolean> {
    const budgets = database.getBudgets();
    const budget = budgets.find(b => b.id === id);
    
    if (!budget) return false;
    
    budget.isActive = false;
    budget.updatedAt = Date.now();
    database.saveBudgets(budgets);
    return true;
  }

  // Calculate spending for a budget
  private async calculateBudgetStats(budget: Budget): Promise<Budget> {
    const { startDate, endDate, period, amount, categoryId } = budget;

    // Determine date range
    let rangeStart: number;
    let rangeEnd: number;

    if (endDate) {
      rangeStart = startDate;
      rangeEnd = endDate;
    } else {
      const current = new Date();
      const currentYear = current.getFullYear();
      const currentMonth = current.getMonth();
      const currentDate = current.getDate();
      
      switch (period) {
        case 'weekly': {
          const dayOfWeek = current.getDay();
          const weekStart = new Date(currentYear, currentMonth, currentDate - dayOfWeek);
          rangeStart = weekStart.getTime();
          rangeEnd = new Date(currentYear, currentMonth, currentDate - dayOfWeek + 6, 23, 59, 59, 999).getTime();
          break;
        }
        case 'monthly': {
          rangeStart = new Date(currentYear, currentMonth, 1).getTime();
          rangeEnd = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59, 999).getTime();
          break;
        }
        case 'yearly': {
          rangeStart = new Date(currentYear, 0, 1).getTime();
          rangeEnd = new Date(currentYear, 11, 31, 23, 59, 59, 999).getTime();
          break;
        }
        default: {
          rangeStart = startDate;
          rangeEnd = Date.now();
        }
      }
    }

    // Query spending
    const { transactionRepository } = await import('./TransactionRepository');
    const transactions = await transactionRepository.getAll({
      startDate: rangeStart,
      endDate: rangeEnd,
      type: 'expense',
    });

    const spent = transactions
      .filter(t => !categoryId || t.categoryId === categoryId)
      .reduce((sum, t) => sum + t.amount, 0);

    const remaining = amount - spent;
    const percentageUsed = amount > 0 ? Math.min((spent / amount) * 100, 100) : 0;

    return {
      ...budget,
      spent,
      remaining,
      percentageUsed,
      isOverBudget: spent > amount,
    };
  }

  async getBudgetAlerts(): Promise<Budget[]> {
    const budgets = await this.getAllActive();
    return budgets.filter(b => (b.percentageUsed ?? 0) >= (b.alertThreshold * 100));
  }

  async getAll(): Promise<Budget[]> {
    const budgets = database.getBudgets();
    return Promise.all(budgets.map(b => this.calculateBudgetStats(b)));
  }
}

export const budgetRepository = new BudgetRepository();
