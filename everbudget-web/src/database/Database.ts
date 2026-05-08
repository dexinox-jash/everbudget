/**
 * 💎 EverBudget Web Database
 * localStorage-based persistent storage
 */

import { WEB_DEFAULT_CATEGORIES } from '@/constants/categories';
import type { Category } from './repositories/CategoryRepository';
import type { Transaction } from './repositories/TransactionRepository';
import type { Budget } from './repositories/BudgetRepository';

const DB_VERSION_KEY = '@everbudget_db_version';
const CATEGORIES_KEY = '@everbudget_categories';
const TRANSACTIONS_KEY = '@everbudget_transactions';
const BUDGETS_KEY = '@everbudget_budgets';
const PREFERENCES_KEY = '@everbudget_preferences';

const CURRENT_VERSION = 1;

class Database {
  private static instance: Database;
  private initializationPromise: Promise<void> | null = null;

  static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  async initialize(): Promise<void> {
    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = this.doInitialize();
    return this.initializationPromise;
  }

  private async doInitialize(): Promise<void> {
    try {
      const versionStr = localStorage.getItem(DB_VERSION_KEY);
      const currentVersion = versionStr ? parseInt(versionStr, 10) : 0;

      if (currentVersion < CURRENT_VERSION) {
        await this.runMigrations(currentVersion);
        localStorage.setItem(DB_VERSION_KEY, CURRENT_VERSION.toString());
      }

      console.log('💎 Web Database initialized successfully');
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      this.initializationPromise = null;
      throw error;
    }
  }

  private async runMigrations(fromVersion: number): Promise<void> {
    console.log(`🔄 Running migrations: ${fromVersion} → ${CURRENT_VERSION}`);

    if (fromVersion < 1) {
      const existingCategories = this.getCategories();
      if (existingCategories.length === 0) {
        this.saveCategories(WEB_DEFAULT_CATEGORIES);
      }

      if (!localStorage.getItem(TRANSACTIONS_KEY)) {
        this.saveTransactions([]);
      }

      if (!localStorage.getItem(BUDGETS_KEY)) {
        this.saveBudgets([]);
      }

      console.log('📦 Migration v1 complete: Initial schema');
    }

    console.log('🎉 All migrations complete');
  }

  getCategories(): Category[] {
    const data = localStorage.getItem(CATEGORIES_KEY);
    return data ? JSON.parse(data) : [];
  }

  saveCategories(categories: Category[]): void {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  }

  getTransactions(): Transaction[] {
    const data = localStorage.getItem(TRANSACTIONS_KEY);
    return data ? JSON.parse(data) : [];
  }

  saveTransactions(transactions: Transaction[]): void {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
  }

  getBudgets(): Budget[] {
    const data = localStorage.getItem(BUDGETS_KEY);
    return data ? JSON.parse(data) : [];
  }

  saveBudgets(budgets: Budget[]): void {
    localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
  }

  getPreference(key: string): string | null {
    const prefs = this.getAllPreferences();
    return prefs[key] ?? null;
  }

  setPreference(key: string, value: string): void {
    const prefs = this.getAllPreferences();
    prefs[key] = value;
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));
  }

  private getAllPreferences(): Record<string, string> {
    const data = localStorage.getItem(PREFERENCES_KEY);
    return data ? JSON.parse(data) : {};
  }

  isInitialized(): boolean {
    return localStorage.getItem(DB_VERSION_KEY) !== null;
  }

  resetDatabase(): void {
    localStorage.removeItem(CATEGORIES_KEY);
    localStorage.removeItem(TRANSACTIONS_KEY);
    localStorage.removeItem(BUDGETS_KEY);
    localStorage.removeItem(PREFERENCES_KEY);
    localStorage.removeItem(DB_VERSION_KEY);
    console.log('🗑️ Database reset complete');
  }

  getCurrentVersion(): number {
    const versionStr = localStorage.getItem(DB_VERSION_KEY);
    return versionStr ? parseInt(versionStr, 10) : 0;
  }
}

export const database = Database.getInstance();
