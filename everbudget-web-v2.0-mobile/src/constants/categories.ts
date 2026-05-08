import type { BudgetCategory, Category } from '@/types';
import { defaultCategories } from './emojis';

// Default categories for web version with emojis
export const DEFAULT_CATEGORIES: BudgetCategory[] = [
  { 
    id: 'cat-1', 
    name: 'Groceries', 
    limit: 400, 
    spent: 0, 
    color: '#00E5FF', 
    icon: '🛒', 
    period: 'monthly' 
  },
  { 
    id: 'cat-2', 
    name: 'Transport', 
    limit: 200, 
    spent: 0, 
    color: '#EC5B13', 
    icon: '🚗', 
    period: 'monthly' 
  },
  { 
    id: 'cat-3', 
    name: 'Dining Out', 
    limit: 150, 
    spent: 0, 
    color: '#F57B3C', 
    icon: '🍽️', 
    period: 'monthly' 
  },
  { 
    id: 'cat-4', 
    name: 'Entertainment', 
    limit: 100, 
    spent: 0, 
    color: '#4DEFFF', 
    icon: '🎬', 
    period: 'monthly' 
  },
  { 
    id: 'cat-5', 
    name: 'Shopping', 
    limit: 200, 
    spent: 0, 
    color: '#9B59B6', 
    icon: '🛍️', 
    period: 'monthly' 
  },
  { 
    id: 'cat-6', 
    name: 'Utilities', 
    limit: 300, 
    spent: 0, 
    color: '#E74C3C', 
    icon: '💡', 
    period: 'monthly' 
  },
  { 
    id: 'cat-7', 
    name: 'Health', 
    limit: 100, 
    spent: 0, 
    color: '#2ECC71', 
    icon: '🏥', 
    period: 'monthly' 
  },
  { 
    id: 'cat-8', 
    name: 'Other', 
    limit: 150, 
    spent: 0, 
    color: '#95A5A6', 
    icon: '📝', 
    period: 'monthly' 
  },
];

// Web storage default categories with emojis
export const WEB_DEFAULT_CATEGORIES: Category[] = defaultCategories.map(cat => ({
  id: cat.id,
  name: cat.name,
  icon: cat.emoji,
  color: cat.color,
  type: cat.type as 'income' | 'expense',
  isDefault: true,
  sortOrder: 0,
  createdAt: Date.now(),
}));

// Re-export for convenience
export { defaultCategories, getCategoryEmoji } from './emojis';
