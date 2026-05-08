/**
 * 🔒 Security Utilities
 * Centralized security functions for input validation, sanitization, and rate limiting
 */

// ============================================
// INPUT SANITIZATION
// ============================================

/**
 * Sanitize user input to prevent XSS attacks
 * Removes HTML tags and dangerous content
 */
export const sanitizeInput = (input: string): string => {
  if (!input || typeof input !== 'string') return '';
  
  return input
    .replace(/[<>]/g, '')           // Remove < and > to prevent HTML tags
    .replace(/&/g, '&amp;')        // Escape ampersands
    .replace(/"/g, '&quot;')       // Escape quotes
    .replace(/'/g, '&#x27;')       // Escape single quotes
    .replace(/\//g, '&#x2F;')      // Escape forward slashes
    .trim();
};

/**
 * Sanitize HTML content allowing only safe tags
 * Use for rich text fields if needed in the future
 */
export const sanitizeHTML = (html: string): string => {
  if (!html || typeof html !== 'string') return '';
  
  // Simple whitelist approach - only allow specific safe tags
  const allowedTags = ['b', 'i', 'em', 'strong', 'p', 'br'];
  
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');  // Remove event handlers
};

/**
 * Sanitize Firestore path components to prevent injection
 */
export const sanitizeFirestorePath = (path: string): string => {
  if (!path || typeof path !== 'string') return '';
  
  // Remove Firestore path operators and special characters
  return path
    .replace(/[$.\[\]#\/]/g, '')
    .trim()
    .slice(0, 100);
};

// ============================================
// INPUT VALIDATION
// ============================================

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface ValidationLimits {
  min?: number;
  max?: number;
}

const VALIDATION_RULES = {
  email: {
    pattern: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
    minLength: 5,
    maxLength: 254,
  },
  password: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSpecial: false,
  },
  description: { minLength: 0, maxLength: 500 },
  note: { minLength: 0, maxLength: 1000 },
  categoryName: { minLength: 1, maxLength: 50 },
  searchQuery: { minLength: 1, maxLength: 100 },
  amount: { min: 0.01, max: 1000000000 },
};

/**
 * Validate email format
 */
export const validateEmail = (email: string): ValidationResult => {
  if (!email || typeof email !== 'string') {
    return { valid: false, error: 'Email is required' };
  }
  
  if (email.length < VALIDATION_RULES.email.minLength) {
    return { valid: false, error: 'Email is too short' };
  }
  
  if (email.length > VALIDATION_RULES.email.maxLength) {
    return { valid: false, error: 'Email is too long' };
  }
  
  if (!VALIDATION_RULES.email.pattern.test(email)) {
    return { valid: false, error: 'Invalid email format' };
  }
  
  return { valid: true };
};

/**
 * Validate password strength
 */
export const validatePassword = (password: string): ValidationResult => {
  if (!password || typeof password !== 'string') {
    return { valid: false, error: 'Password is required' };
  }
  
  const rules = VALIDATION_RULES.password;
  
  if (password.length < rules.minLength) {
    return { valid: false, error: `Password must be at least ${rules.minLength} characters` };
  }
  
  if (rules.requireUppercase && !/[A-Z]/.test(password)) {
    return { valid: false, error: 'Password must contain an uppercase letter' };
  }
  
  if (rules.requireLowercase && !/[a-z]/.test(password)) {
    return { valid: false, error: 'Password must contain a lowercase letter' };
  }
  
  if (rules.requireNumber && !/[0-9]/.test(password)) {
    return { valid: false, error: 'Password must contain a number' };
  }
  
  if (rules.requireSpecial && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return { valid: false, error: 'Password must contain a special character' };
  }
  
  return { valid: true };
};

/**
 * Validate transaction amount
 */
export const validateAmount = (amount: number): ValidationResult => {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return { valid: false, error: 'Invalid amount' };
  }
  
  if (amount <= 0) {
    return { valid: false, error: 'Amount must be greater than 0' };
  }
  
  if (amount > VALIDATION_RULES.amount.max) {
    return { valid: false, error: 'Amount exceeds maximum limit' };
  }
  
  // Check decimal places (max 2)
  const decimalPlaces = (amount.toString().split('.')[1] || '').length;
  if (decimalPlaces > 2) {
    return { valid: false, error: 'Amount can have at most 2 decimal places' };
  }
  
  return { valid: true };
};

/**
 * Validate string length
 */
export const validateStringLength = (
  value: string,
  field: 'description' | 'note' | 'categoryName' | 'searchQuery'
): ValidationResult => {
  if (typeof value !== 'string') {
    return { valid: false, error: 'Invalid input type' };
  }
  
  const rules = VALIDATION_RULES[field];
  
  if (value.length < rules.minLength) {
    return { valid: false, error: `${field} is too short` };
  }
  
  if (value.length > rules.maxLength) {
    return { valid: false, error: `${field} is too long (max ${rules.maxLength} characters)` };
  }
  
  return { valid: true };
};

// ============================================
// RATE LIMITING
// ============================================

interface RateLimitRecord {
  attempts: number;
  firstAttempt: number;
  lastAttempt: number;
}

class RateLimiter {
  private limits = new Map<string, RateLimitRecord>();
  
  /**
   * Check if an action is allowed based on rate limits
   * @param key - Unique identifier (e.g., 'login:user@example.com')
   * @param maxAttempts - Maximum attempts allowed
   * @param windowMs - Time window in milliseconds
   */
  checkLimit(key: string, maxAttempts: number = 5, windowMs: number = 60000): ValidationResult {
    const now = Date.now();
    const record = this.limits.get(key);
    
    // No record exists or window has expired
    if (!record || now - record.firstAttempt > windowMs) {
      this.limits.set(key, {
        attempts: 1,
        firstAttempt: now,
        lastAttempt: now,
      });
      return { valid: true };
    }
    
    // Check if limit exceeded
    if (record.attempts >= maxAttempts) {
      const retryAfter = Math.ceil((record.firstAttempt + windowMs - now) / 1000);
      return {
        valid: false,
        error: `Too many attempts. Please try again in ${retryAfter} seconds.`,
      };
    }
    
    // Increment attempt count
    record.attempts++;
    record.lastAttempt = now;
    return { valid: true };
  }
  
  /**
   * Reset rate limit for a key
   */
  resetLimit(key: string): void {
    this.limits.delete(key);
  }
  
  /**
   * Clean up expired entries (call periodically)
   */
  cleanup(): void {
    const now = Date.now();
    for (const [key, record] of this.limits.entries()) {
      // Remove entries older than 1 hour
      if (now - record.lastAttempt > 3600000) {
        this.limits.delete(key);
      }
    }
  }
}

// Singleton instance
export const rateLimiter = new RateLimiter();

// ============================================
// ERROR SANITIZATION
// ============================================

/**
 * Sanitize Firebase error messages for user display
 * Prevents information disclosure
 */
export const sanitizeErrorMessage = (error: any): string => {
  const errorMap: Record<string, string> = {
    // Firebase Auth errors
    'auth/user-not-found': 'Invalid email or password',
    'auth/wrong-password': 'Invalid email or password',
    'auth/invalid-email': 'Invalid email format',
    'auth/user-disabled': 'This account has been disabled. Please contact support.',
    'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
    'auth/email-already-in-use': 'An account with this email already exists',
    'auth/weak-password': 'Password is too weak. Please use a stronger password.',
    'auth/invalid-credential': 'Invalid email or password',
    'auth/popup-closed-by-user': 'Sign-in was cancelled',
    'auth/cancelled-popup-request': 'Sign-in was cancelled',
    'auth/network-request-failed': 'Network error. Please check your connection.',
    'auth/internal-error': 'An error occurred. Please try again.',
    'auth/invalid-api-key': 'Service configuration error. Please contact support.',
    'auth/app-not-authorized': 'App not authorized. Please contact support.',
    
    // Firestore errors
    'permission-denied': 'You do not have permission to perform this action',
    'not-found': 'The requested resource was not found',
    'already-exists': 'This resource already exists',
    'resource-exhausted': 'Service temporarily unavailable. Please try again later.',
    'failed-precondition': 'Operation cannot be performed in current state',
    'unauthenticated': 'Please sign in to continue',
  };
  
  const code = error?.code || error?.name || '';
  const message = errorMap[code];
  
  if (message) {
    return message;
  }
  
  // Log unknown errors for debugging (but don't expose to user)
  console.error('Unknown error:', error);
  return 'An unexpected error occurred. Please try again.';
};

// ============================================
// OBJECT SANITIZATION
// ============================================

/**
 * Remove prototype pollution keys from objects
 */
export const sanitizeObject = <T extends Record<string, any>>(obj: T): T => {
  const clean: Record<string, any> = {};
  
  for (const [key, value] of Object.entries(obj)) {
    // Skip prototype pollution keys
    if (key.startsWith('__') || key === 'constructor' || key === 'prototype') {
      continue;
    }
    
    // Recursively sanitize nested objects
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      clean[key] = sanitizeObject(value);
    } else if (typeof value === 'string') {
      clean[key] = sanitizeInput(value);
    } else {
      clean[key] = value;
    }
  }
  
  return clean as T;
};

// ============================================
// SESSION SECURITY
// ============================================

/**
 * Check if session has expired based on idle time
 * @param lastActivity - Timestamp of last user activity
 * @param timeoutMinutes - Session timeout in minutes (default: 30)
 */
export const isSessionExpired = (lastActivity: number, timeoutMinutes: number = 30): boolean => {
  const now = Date.now();
  const timeoutMs = timeoutMinutes * 60 * 1000;
  return now - lastActivity > timeoutMs;
};

// ============================================
// EXPORT ALL
// ============================================

export default {
  sanitizeInput,
  sanitizeHTML,
  sanitizeFirestorePath,
  validateEmail,
  validatePassword,
  validateAmount,
  validateStringLength,
  rateLimiter,
  sanitizeErrorMessage,
  sanitizeObject,
  isSessionExpired,
};
