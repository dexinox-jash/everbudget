/**
 * 🔒 Security Utilities
 * XSS Prevention, Input Validation, and Sanitization
 */

// ============================================
// XSS PREVENTION
// ============================================

/**
 * Sanitize user input to prevent XSS attacks
 * Removes HTML tags and encodes special characters
 */
export function sanitizeInput(input: string): string {
  if (!input || typeof input !== 'string') return '';
  
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .replace(/\\/g, '&#x5C;')
    .replace(/`/g, '&#96;')
    .replace(/\n/g, '\\n')
    .trim();
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength
 * - At least 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 */
export function isValidPassword(password: string): boolean {
  if (!password || password.length < 8) return false;
  
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  
  return hasUppercase && hasLowercase && hasNumber;
}

/**
 * Get password validation error message
 */
export function getPasswordValidationError(password: string): string | null {
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }
  if (!/\d/.test(password)) {
    return 'Password must contain at least one number';
  }
  return null;
}

// ============================================
// INPUT LENGTH VALIDATION
// ============================================

const MAX_LENGTHS = {
  displayName: 100,
  description: 500,
  category: 100,
  note: 1000,
  merchant: 200,
};

/**
 * Truncate string to maximum length
 */
export function truncate(str: string, maxLength: number): string {
  if (!str || str.length <= maxLength) return str;
  return str.substring(0, maxLength);
}

/**
 * Validate and sanitize transaction description
 */
export function sanitizeTransactionDescription(description: string): string {
  return truncate(sanitizeInput(description), MAX_LENGTHS.description);
}

/**
 * Validate and sanitize category name
 */
export function sanitizeCategoryName(name: string): string {
  return truncate(sanitizeInput(name), MAX_LENGTHS.category);
}

/**
 * Validate amount (must be non-negative number)
 */
export function isValidAmount(amount: number): boolean {
  return typeof amount === 'number' && !isNaN(amount) && amount >= 0 && amount <= 999999999;
}

// ============================================
// RATE LIMITING
// ============================================

interface RateLimitEntry {
  count: number;
  timestamp: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

/**
 * Check if action should be rate limited
 * @param key - Unique identifier for the action (e.g., userId + action)
 * @param maxRequests - Maximum requests allowed in the window
 * @param windowMs - Time window in milliseconds
 */
export function isRateLimited(key: string, maxRequests: number = 5, windowMs: number = 60000): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(key);
  
  if (!entry) {
    rateLimitStore.set(key, { count: 1, timestamp: now });
    return false;
  }
  
  // Reset if window has passed
  if (now - entry.timestamp > windowMs) {
    rateLimitStore.set(key, { count: 1, timestamp: now });
    return false;
  }
  
  // Check limit
  if (entry.count >= maxRequests) {
    return true;
  }
  
  entry.count++;
  return false;
}

/**
 * Clear rate limit for a key (useful for testing or logout)
 */
export function clearRateLimit(key: string): void {
  rateLimitStore.delete(key);
}

// ============================================
// ERROR SANITIZATION
// ============================================

/**
 * Sanitize error messages to prevent information leakage
 */
export function sanitizeErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    // Don't expose internal error details to users
    const message = error.message.toLowerCase();
    
    if (message.includes('permission') || message.includes('unauthorized')) {
      return 'You do not have permission to perform this action';
    }
    if (message.includes('not found') || message.includes('does not exist')) {
      return 'The requested item was not found';
    }
    if (message.includes('network') || message.includes('timeout')) {
      return 'Network error. Please check your connection and try again';
    }
    
    return 'An unexpected error occurred. Please try again';
  }
  
  return 'An unexpected error occurred';
}

// ============================================
// HTML SANITIZATION (for rich text if needed)
// ============================================

const ALLOWED_TAGS = ['b', 'i', 'em', 'strong', 'br', 'p'];

/**
 * Strip all HTML tags except allowed ones
 */
export function stripHtml(html: string): string {
  if (!html) return '';
  
  // First escape < and > for non-allowed tags
  return html.replace(/<\/?([^>]+)>/g, (match, tag) => {
    const tagName = tag.split(' ')[0].toLowerCase();
    if (ALLOWED_TAGS.includes(tagName)) {
      return match; // Keep allowed tags
    }
    return ''; // Remove disallowed tags
  });
}

// ============================================
// URL VALIDATION
// ============================================

/**
 * Validate URL to prevent javascript: protocol injection
 */
export function isSafeUrl(url: string): boolean {
  if (!url) return false;
  
  try {
    const parsed = new URL(url, window.location.origin);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
