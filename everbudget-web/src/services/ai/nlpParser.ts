/**
 * 🤖 Natural Language Processing Parser for AI Chat
 * Parses user commands into structured intents and entities
 */

import type { Category } from '@/types';

// Intent Types
export type IntentType = 
  | 'ADD_TRANSACTION' 
  | 'CREATE_CATEGORY' 
  | 'GET_INSIGHTS' 
  | 'UPDATE_BUDGET'
  | 'DELETE_TRANSACTION'
  | 'LIST_TRANSACTIONS'
  | 'SHOW_HELP'
  | 'UNKNOWN';

// Transaction Type
export type TransactionType = 'income' | 'expense';

// Parsed Date Result
export interface ParsedDate {
  timestamp: number;
  label: string;
}

// Parsed Entity Result
export interface ParsedEntities {
  amount?: number;
  type?: TransactionType;
  category?: string;
  description?: string;
  date?: ParsedDate;
  merchant?: string;
  budgetAmount?: number;
  period?: 'weekly' | 'monthly' | 'yearly';
  isConfirmation?: boolean;
  isNegation?: boolean;
}

// Parsed Intent Result
export interface ParsedIntent {
  intent: IntentType;
  entities: ParsedEntities;
  confidence: number;
  originalText: string;
  missingFields: string[];
}

// Intent Detection Patterns
const INTENT_PATTERNS: Record<IntentType, RegExp[]> = {
  ADD_TRANSACTION: [
    /(?:add|spent|paid|bought|purchase[ds]?|got|receive[ds]?|earne[ds]?|made?)\s+/i,
    /\$?\d+(?:\.\d{2})?\s+(?:for|on|at|to)\s+/i,
    /(?:coffee|lunch|dinner|gas|groceries|rent|salary)\s+(?:\$?\d+)/i,
    /\$\d+(?:\.\d{2})?/,
  ],
  CREATE_CATEGORY: [
    /(?:create|add|make|new)\s+(?:category|bucket|group)/i,
    /(?:category|bucket)\s+(?:called|named)\s+\w+/i,
  ],
  GET_INSIGHTS: [
    /(?:analyze|show|tell|give|what|how|spending|pattern|insight|breakdown|report)/i,
    /(?:budget|saving|tip|advice|recommendation|suggest)/i,
    /(?:where|what)\s+(?:did\s+i\s+spend|is\s+my\s+money)/i,
  ],
  UPDATE_BUDGET: [
    /(?:set|update|change|modify|adjust)\s+(?:budget|limit)/i,
    /(?:budget|limit)\s+(?:of|for)\s+/i,
  ],
  DELETE_TRANSACTION: [
    /(?:delete|remove|undo)\s+(?:transaction|expense|income|entry|last|it)/i,
    /(?:remove|delete)\s+\w+\s+(?:transaction|expense)/i,
  ],
  LIST_TRANSACTIONS: [
    /(?:list|show|view|see|get)\s+(?:transactions?|expenses?|income|history)/i,
    /(?:what\s+did\s+i\s+buy|recent\s+transactions?)/i,
  ],
  SHOW_HELP: [
    /(?:help|what\s+can\s+you\s+do|how\s+to|commands?|options)/i,
    /\?$/,
  ],
  UNKNOWN: [],
};

// Transaction type indicators
const TYPE_INDICATORS: Record<TransactionType, string[]> = {
  expense: [
    'spent', 'paid', 'bought', 'purchase', 'cost', 'expense', 'fee', 'bill',
    'at', 'on', 'for', 'buy', 'get', 'got', 'ordering', 'order',
  ],
  income: [
    'earned', 'received', 'got paid', 'salary', 'wage', 'income', 'deposit',
    'refund', 'bonus', 'commission', 'dividend', 'interest', 'payment received',
  ],
};

// Common merchant/place patterns
const MERCHANT_PATTERNS = [
  /at\s+([A-Za-z][A-Za-z\s&]+)(?:\s|$|,|\.)/i,
  /from\s+([A-Za-z][A-Za-z\s&]+)(?:\s|$|,|\.)/i,
  /(?:bought|got)\s+.+?\s+from\s+([A-Za-z][A-Za-z\s&]+)/i,
];

// Amount patterns
const AMOUNT_PATTERNS = [
  /\$\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/,
  /(\d+(?:\.\d{1,2})?)\s*(?:dollars?|bucks?)/i,
  /(\d+(?:\.\d{1,2})?)\s*(?:usd|\$)/i,
  /(?:amount|for)\s+(?:of\s+)?(\d+(?:\.\d{1,2})?)/i,
];

// Date patterns
const DATE_PATTERNS: Array<{ pattern: RegExp; handler: () => ParsedDate }> = [
  {
    pattern: /\btoday\b/i,
    handler: () => ({ timestamp: Date.now(), label: 'today' }),
  },
  {
    pattern: /\byesterday\b/i,
    handler: () => ({ 
      timestamp: Date.now() - 24 * 60 * 60 * 1000, 
      label: 'yesterday' 
    }),
  },
  {
    pattern: /\b(?:last\s+)?week\b/i,
    handler: () => ({ 
      timestamp: Date.now() - 7 * 24 * 60 * 60 * 1000, 
      label: 'last week' 
    }),
  },
  {
    pattern: /\b(?:last\s+)?month\b/i,
    handler: () => ({ 
      timestamp: Date.now() - 30 * 24 * 60 * 60 * 1000, 
      label: 'last month' 
    }),
  },
  {
    pattern: /\bmonday\b/i,
    handler: () => getDayTimestamp(1),
  },
  {
    pattern: /\btuesday\b/i,
    handler: () => getDayTimestamp(2),
  },
  {
    pattern: /\bwednesday\b/i,
    handler: () => getDayTimestamp(3),
  },
  {
    pattern: /\bthursday\b/i,
    handler: () => getDayTimestamp(4),
  },
  {
    pattern: /\bfriday\b/i,
    handler: () => getDayTimestamp(5),
  },
  {
    pattern: /\bsaturday\b/i,
    handler: () => getDayTimestamp(6),
  },
  {
    pattern: /\bsunday\b/i,
    handler: () => getDayTimestamp(0),
  },
];

// Helper to get timestamp for a specific day of week
function getDayTimestamp(dayOfWeek: number): ParsedDate {
  const now = new Date();
  const currentDay = now.getDay();
  const daysAgo = (currentDay - dayOfWeek + 7) % 7 || 7;
  const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return { timestamp: date.getTime(), label: days[dayOfWeek] };
}

// Confirmation/negation patterns
const CONFIRMATION_PATTERNS = [
  /^\s*(yes|yeah|yep|yup|sure|ok|okay|correct|right|exactly|please do|go ahead)\s*$/i,
];

const NEGATION_PATTERNS = [
  /^\s*(no|nope|nah|not correct|wrong|cancel|don't|do not|nevermind)\s*$/i,
];

/**
 * Detect intent from user input
 */
function detectIntent(text: string): { intent: IntentType; confidence: number } {
  const scores: Record<IntentType, number> = {
    ADD_TRANSACTION: 0,
    CREATE_CATEGORY: 0,
    GET_INSIGHTS: 0,
    UPDATE_BUDGET: 0,
    DELETE_TRANSACTION: 0,
    LIST_TRANSACTIONS: 0,
    SHOW_HELP: 0,
    UNKNOWN: 0.1,
  };

  // Score each intent based on pattern matches
  (Object.keys(INTENT_PATTERNS) as IntentType[]).forEach((intent) => {
    INTENT_PATTERNS[intent].forEach((pattern) => {
      if (pattern.test(text)) {
        scores[intent] += 1;
      }
    });
  });

  // Boost ADD_TRANSACTION if amount is present
  if (AMOUNT_PATTERNS.some(p => p.test(text))) {
    scores.ADD_TRANSACTION += 0.5;
  }

  // Check for confirmation/negation
  if (CONFIRMATION_PATTERNS.some(p => p.test(text))) {
    return { intent: 'ADD_TRANSACTION', confidence: 1 }; // Special handling for confirmation
  }

  // Find highest scoring intent
  let bestIntent: IntentType = 'UNKNOWN';
  let bestScore = 0;

  (Object.keys(scores) as IntentType[]).forEach((intent) => {
    if (scores[intent] > bestScore) {
      bestScore = scores[intent];
      bestIntent = intent;
    }
  });

  // Calculate confidence (normalize to 0-1)
  const confidence = Math.min(bestScore / 2, 1);

  return { intent: bestIntent, confidence };
}

/**
 * Extract amount from text
 */
function extractAmount(text: string): number | undefined {
  for (const pattern of AMOUNT_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      const amountStr = match[1].replace(/,/g, '');
      const amount = parseFloat(amountStr);
      if (!isNaN(amount) && amount > 0) {
        return amount;
      }
    }
  }
  return undefined;
}

/**
 * Extract transaction type from text
 */
function extractType(text: string): TransactionType | undefined {
  const lowerText = text.toLowerCase();
  
  // Check income indicators
  for (const indicator of TYPE_INDICATORS.income) {
    if (lowerText.includes(indicator)) {
      return 'income';
    }
  }
  
  // Check expense indicators
  for (const indicator of TYPE_INDICATORS.expense) {
    if (lowerText.includes(indicator)) {
      return 'expense';
    }
  }
  
  return undefined;
}

/**
 * Extract merchant/place from text
 */
function extractMerchant(text: string): string | undefined {
  for (const pattern of MERCHANT_PATTERNS) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  return undefined;
}

/**
 * Extract date from text
 */
function extractDate(text: string): ParsedDate | undefined {
  for (const { pattern, handler } of DATE_PATTERNS) {
    if (pattern.test(text)) {
      return handler();
    }
  }
  return undefined;
}

/**
 * Extract description from text
 * Tries to find what the transaction was for
 */
function extractDescription(text: string, merchant?: string): string | undefined {
  const lowerText = text.toLowerCase();
  
  // Common item descriptions
  const commonItems = [
    'coffee', 'lunch', 'dinner', 'breakfast', 'groceries', 'gas', 
    'uber', 'taxi', 'rent', 'utilities', 'phone', 'internet',
    'salary', 'freelance', 'consulting', 'bonus', 'gift',
  ];
  
  // Look for common items first
  for (const item of commonItems) {
    if (lowerText.includes(item)) {
      return item.charAt(0).toUpperCase() + item.slice(1);
    }
  }
  
  // If merchant is present, use it as description
  if (merchant) {
    return merchant;
  }
  
  return undefined;
}

/**
 * Check if text is a confirmation
 */
export function isConfirmation(text: string): boolean {
  return CONFIRMATION_PATTERNS.some(p => p.test(text));
}

/**
 * Check if text is a negation
 */
export function isNegation(text: string): boolean {
  return NEGATION_PATTERNS.some(p => p.test(text));
}

/**
 * Calculate Levenshtein distance for fuzzy matching
 */
function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];
  
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[b.length][a.length];
}

/**
 * Find best matching category using fuzzy matching
 */
export function findBestCategory(
  text: string, 
  categories: Category[]
): { category: Category | null; similarity: number } {
  if (categories.length === 0) {
    return { category: null, similarity: 0 };
  }

  const normalizedText = text.toLowerCase().trim();
  let bestMatch: Category | null = null;
  let bestScore = 0;
  
  for (const category of categories) {
    const normalizedName = category.name.toLowerCase();
    
    // Exact match
    if (normalizedName === normalizedText) {
      return { category, similarity: 1 };
    }
    
    // Contains match
    if (normalizedName.includes(normalizedText) || normalizedText.includes(normalizedName)) {
      const score = 0.8;
      if (score > bestScore) {
        bestScore = score;
        bestMatch = category;
      }
    }
    
    // Fuzzy match using Levenshtein distance
    const maxLen = Math.max(normalizedName.length, normalizedText.length);
    if (maxLen > 0) {
      const distance = levenshteinDistance(normalizedName, normalizedText);
      const similarity = 1 - distance / maxLen;
      
      if (similarity > 0.6 && similarity > bestScore) {
        bestScore = similarity;
        bestMatch = category;
      }
    }
  }
  
  return { category: bestMatch, similarity: bestScore };
}

/**
 * Extract category name from text (for creating new categories)
 */
function extractCategoryName(text: string): string | undefined {
  const patterns = [
    /(?:category|called|named)\s+["']?([^"'.,]+)["']?/i,
    /(?:new\s+category)\s+["']?([^"'.,]+)["']?/i,
    /(?:create|add)\s+["']?([^"'.,]{2,20})["']?\s+(?:category|bucket)/i,
  ];
  
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  
  return undefined;
}

/**
 * Main parse function
 */
export function parseUserInput(
  text: string, 
  categories: Category[] = []
): ParsedIntent {
  const trimmedText = text.trim();
  
  // Detect intent
  const { intent, confidence } = detectIntent(trimmedText);
  
  // Extract entities based on intent
  const entities: ParsedEntities = {};
  const missingFields: string[] = [];
  
  // Check for confirmation/negation
  entities.isConfirmation = isConfirmation(trimmedText);
  entities.isNegation = isNegation(trimmedText);
  
  // Extract amount (common for many intents)
  entities.amount = extractAmount(trimmedText);
  
  // Extract type
  entities.type = extractType(trimmedText);
  
  // Extract merchant
  entities.merchant = extractMerchant(trimmedText);
  
  // Extract date
  entities.date = extractDate(trimmedText);
  
  // Intent-specific processing
  switch (intent) {
    case 'ADD_TRANSACTION': {
      // Default to expense if type not specified but amount is
      if (!entities.type && entities.amount) {
        entities.type = 'expense';
      }
      
      // Try to find category
      const { category, similarity } = findBestCategory(trimmedText, categories);
      if (category && similarity > 0.5) {
        entities.category = category.id;
      }
      
      // Extract description
      entities.description = extractDescription(trimmedText, entities.merchant);
      
      // Check for missing required fields
      if (!entities.amount) {
        missingFields.push('amount');
      }
      if (!entities.description && !entities.merchant) {
        missingFields.push('description');
      }
      break;
    }
    
    case 'CREATE_CATEGORY': {
      const categoryName = extractCategoryName(trimmedText);
      if (categoryName) {
        entities.description = categoryName;
      } else {
        missingFields.push('category name');
      }
      
      // Infer type from context
      if (!entities.type) {
        // Default to expense for new categories unless income keywords present
        const incomeKeywords = ['income', 'earning', 'revenue', 'salary', 'wage'];
        const hasIncomeKeyword = incomeKeywords.some(k => 
          trimmedText.toLowerCase().includes(k)
        );
        entities.type = hasIncomeKeyword ? 'income' : 'expense';
      }
      break;
    }
    
    case 'UPDATE_BUDGET': {
      if (!entities.amount) {
        missingFields.push('budget amount');
      }
      
      // Try to find category for budget
      const { category } = findBestCategory(trimmedText, categories);
      if (category) {
        entities.category = category.id;
      }
      
      // Default period
      entities.period = 'monthly';
      if (/weekly/i.test(trimmedText)) entities.period = 'weekly';
      if (/yearly|annual/i.test(trimmedText)) entities.period = 'yearly';
      break;
    }
    
    case 'GET_INSIGHTS':
    case 'LIST_TRANSACTIONS':
    case 'DELETE_TRANSACTION':
    case 'SHOW_HELP':
    case 'UNKNOWN':
      // These intents don't have strict required fields
      break;
  }
  
  // Default date to now if not specified for transactions
  if ((intent === 'ADD_TRANSACTION' || intent === 'DELETE_TRANSACTION') && !entities.date) {
    entities.date = { timestamp: Date.now(), label: 'today' };
  }
  
  return {
    intent,
    entities,
    confidence,
    originalText: trimmedText,
    missingFields,
  };
}

/**
 * Generate a human-readable summary of the parsed intent
 */
export function generateIntentSummary(parsed: ParsedIntent): string {
  const { intent, entities } = parsed;
  
  switch (intent) {
    case 'ADD_TRANSACTION': {
      if (!entities.amount) return null as unknown as string;
      
      const type = entities.type || 'expense';
      const amount = entities.amount.toFixed(2);
      const description = entities.description || entities.merchant || 'transaction';
      const dateLabel = entities.date?.label || 'today';
      
      return `$${amount} ${type} for "${description}" ${dateLabel !== 'today' ? `on ${dateLabel}` : ''}`;
    }
    
    case 'CREATE_CATEGORY': {
      const name = entities.description || 'New Category';
      const type = entities.type || 'expense';
      return `Create new ${type} category called "${name}"`;
    }
    
    case 'UPDATE_BUDGET': {
      if (!entities.amount) return null as unknown as string;
      const amount = entities.amount.toFixed(2);
      const period = entities.period || 'monthly';
      return `Set ${period} budget of $${amount}`;
    }
    
    default:
      return '';
  }
}

/**
 * Generate a confirmation message
 */
export function generateConfirmationMessage(parsed: ParsedIntent): string {
  const summary = generateIntentSummary(parsed);
  
  if (!summary) {
    return "I didn't understand that completely. Could you provide more details?";
  }
  
  const messages: Record<IntentType, string> = {
    ADD_TRANSACTION: `I'll add a ${summary}. Is this correct?`,
    CREATE_CATEGORY: `I'll ${summary.toLowerCase()}. Is this correct?`,
    UPDATE_BUDGET: `I'll ${summary.toLowerCase()}. Is this correct?`,
    GET_INSIGHTS: `Let me analyze that for you...`,
    DELETE_TRANSACTION: `Are you sure you want to delete this?`,
    LIST_TRANSACTIONS: `Here are your transactions:`,
    SHOW_HELP: `Here's what I can help you with:`,
    UNKNOWN: `I'm not sure what you mean. Can you rephrase?`,
  };
  
  return messages[parsed.intent] || messages.UNKNOWN;
}

/**
 * Generate follow-up question for missing fields
 */
export function generateFollowUpQuestion(parsed: ParsedIntent): string | null {
  if (parsed.missingFields.length === 0) {
    return null;
  }
  
  const field = parsed.missingFields[0];
  
  const questions: Record<string, string> = {
    amount: "How much was it?",
    'budget amount': "What's the budget amount?",
    description: "What was this for?",
    'category name': "What should I call this category?",
  };
  
  return questions[field] || `I need to know the ${field}.`;
}
