/**
 * 🎨 Apple iOS Emoji Icons
 * Using native emojis for cross-platform compatibility
 */

// Category Emojis
export const categoryEmojis: Record<string, string> = {
  // Income
  salary: '💰',
  freelance: '💻',
  investments: '📈',
  gifts: '🎁',
  other_income: '💵',
  
  // Food & Dining
  food: '🍽️',
  dining: '🍽️',
  groceries: '🛒',
  restaurant: '🍜',
  
  // Transportation
  transport: '🚗',
  car: '🚘',
  gas: '⛽',
  public_transport: '🚌',
  taxi: '🚕',
  
  // Shopping
  shopping: '🛍️',
  clothes: '👕',
  electronics: '📱',
  
  // Entertainment
  entertainment: '🎬',
  movies: '🎥',
  games: '🎮',
  music: '🎵',
  
  // Bills & Utilities
  bills: '💡',
  utilities: '⚡',
  electricity: '🔌',
  water: '💧',
  internet: '🌐',
  phone: '📞',
  rent: '🏠',
  
  // Health
  health: '🏥',
  medical: '💊',
  pharmacy: '💉',
  gym: '💪',
  
  // Education
  education: '📚',
  books: '📖',
  courses: '🎓',
  
  // Travel
  travel: '✈️',
  hotel: '🏨',
  vacation: '🏖️',
  
  // Home
  home: '🏡',
  furniture: '🛋️',
  maintenance: '🔧',
  
  // Personal
  beauty: '💄',
  personal: '🧴',
  
  // Other
  other: '📝',
  miscellaneous: '📦',
};

// Transaction Type Emojis
export const transactionEmojis = {
  income: '💚',
  expense: '❤️',
};

// Navigation Emojis
export const navEmojis = {
  dashboard: '📊',
  transactions: '📄',
  insights: '🤖',
  budgets: '🎯',
  add: '➕',
  settings: '⚙️',
  profile: '👤',
  menu: '☰',
};

// Status Emojis
export const statusEmojis = {
  success: '✅',
  error: '❌',
  warning: '⚠️',
  info: 'ℹ️',
  loading: '⏳',
};

// Finance Emojis
export const financeEmojis = {
  wallet: '👛',
  money: '💵',
  coins: '🪙',
  credit_card: '💳',
  bank: '🏦',
  chart_up: '📈',
  chart_down: '📉',
  chart: '📊',
  piggy_bank: '🐷',
  dollar: '💲',
  euro: '💶',
  pound: '💷',
  yen: '💴',
  bitcoin: '₿',
};

// AI Feature Emojis
export const aiEmojis = {
  robot: '🤖',
  brain: '🧠',
  sparkle: '✨',
  lightbulb: '💡',
  magic: '🪄',
  target: '🎯',
  crystal_ball: '🔮',
};

// Action Emojis
export const actionEmojis = {
  add: '➕',
  remove: '➖',
  delete: '🗑️',
  edit: '✏️',
  save: '💾',
  search: '🔍',
  filter: '🔽',
  sort: '📋',
  refresh: '🔄',
  close: '❌',
  back: '◀️',
  next: '▶️',
  check: '✅',
  error: '❌',
  logout: '🚪',
  copy: '📋',
};

// Time Emojis
export const timeEmojis = {
  today: '📅',
  week: '📆',
  month: '🗓️',
  year: '🎆',
  clock: '⏰',
  history: '🕐',
  calendar: '📅',
};

// Get emoji for category name
export function getCategoryEmoji(categoryName: string): string {
  const normalized = categoryName.toLowerCase().replace(/[^a-z]/g, '_');
  
  // Direct match
  if (categoryEmojis[normalized]) {
    return categoryEmojis[normalized];
  }
  
  // Partial match
  for (const [key, emoji] of Object.entries(categoryEmojis)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return emoji;
    }
  }
  
  // Default
  return '💰';
}

// Default category list with emojis
export const defaultCategories = [
  { id: 'inc_salary', name: 'Salary', emoji: '💰', type: 'income', color: '#2E8B57' },
  { id: 'inc_freelance', name: 'Freelance', emoji: '💻', type: 'income', color: '#4682B4' },
  { id: 'inc_investments', name: 'Investments', emoji: '📈', type: 'income', color: '#DAA520' },
  { id: 'inc_gifts', name: 'Gifts', emoji: '🎁', type: 'income', color: '#FF69B4' },
  { id: 'inc_other', name: 'Other Income', emoji: '💵', type: 'income', color: '#808080' },
  
  { id: 'exp_food', name: 'Food & Dining', emoji: '🍽️', type: 'expense', color: '#FF6347' },
  { id: 'exp_transport', name: 'Transportation', emoji: '🚗', type: 'expense', color: '#4169E1' },
  { id: 'exp_shopping', name: 'Shopping', emoji: '🛍️', type: 'expense', color: '#FF1493' },
  { id: 'exp_entertainment', name: 'Entertainment', emoji: '🎬', type: 'expense', color: '#9370DB' },
  { id: 'exp_bills', name: 'Bills & Utilities', emoji: '💡', type: 'expense', color: '#FF8C00' },
  { id: 'exp_health', name: 'Health & Medical', emoji: '🏥', type: 'expense', color: '#DC143C' },
  { id: 'exp_education', name: 'Education', emoji: '📚', type: 'expense', color: '#20B2AA' },
  { id: 'exp_travel', name: 'Travel', emoji: '✈️', type: 'expense', color: '#00CED1' },
  { id: 'exp_home', name: 'Home & Rent', emoji: '🏠', type: 'expense', color: '#8B4513' },
  { id: 'exp_other', name: 'Other Expense', emoji: '📝', type: 'expense', color: '#808080' },
];
