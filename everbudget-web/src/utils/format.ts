/**
 * Format utilities
 */

// Helper to ensure numeric values
const ensureNumber = (value: unknown, defaultValue = 0): number => {
  if (typeof value === 'number' && !isNaN(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
};

/**
 * Format a number as currency
 * @param amount - The amount to format (number or string)
 * @param currency - The currency code (default: 'USD')
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number | string | undefined | null, currency = 'USD'): string {
  const numAmount = ensureNumber(amount);
  
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numAmount);
  } catch (error) {
    // Fallback for environments without Intl support
    return `$${numAmount.toFixed(2)}`;
  }
}

/**
 * Format a number in compact notation (e.g., 1.2K, 3M)
 * @param amount - The amount to format
 * @returns Compact number string
 */
export function formatCompactNumber(amount: number | string | undefined | null): string {
  const numAmount = ensureNumber(amount);
  
  try {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(numAmount);
  } catch (error) {
    // Fallback
    if (Math.abs(numAmount) >= 1000000) {
      return `${(numAmount / 1000000).toFixed(1)}M`;
    }
    if (Math.abs(numAmount) >= 1000) {
      return `${(numAmount / 1000).toFixed(1)}K`;
    }
    return numAmount.toString();
  }
}

/**
 * Format a timestamp as a date string
 * @param timestamp - The timestamp (number, string, or Date)
 * @returns Formatted date string
 */
export function formatDate(timestamp: number | string | Date | undefined | null): string {
  if (!timestamp) return 'Invalid date';
  
  const date = typeof timestamp === 'number' 
    ? new Date(timestamp) 
    : typeof timestamp === 'string' 
      ? new Date(timestamp) 
      : timestamp;
  
  if (isNaN(date.getTime())) {
    return 'Invalid date';
  }
  
  try {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch (error) {
    return date.toISOString().split('T')[0];
  }
}

/**
 * Format a timestamp as a short date string (no year)
 * @param timestamp - The timestamp (number, string, or Date)
 * @returns Formatted short date string
 */
export function formatShortDate(timestamp: number | string | Date | undefined | null): string {
  if (!timestamp) return 'Invalid date';
  
  const date = typeof timestamp === 'number' 
    ? new Date(timestamp) 
    : typeof timestamp === 'string' 
      ? new Date(timestamp) 
      : timestamp;
  
  if (isNaN(date.getTime())) {
    return 'Invalid date';
  }
  
  try {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  } catch (error) {
    return `${date.getMonth() + 1}/${date.getDate()}`;
  }
}

/**
 * Format a timestamp as a time string
 * @param timestamp - The timestamp (number, string, or Date)
 * @returns Formatted time string
 */
export function formatTime(timestamp: number | string | Date | undefined | null): string {
  if (!timestamp) return 'Invalid time';
  
  const date = typeof timestamp === 'number' 
    ? new Date(timestamp) 
    : typeof timestamp === 'string' 
      ? new Date(timestamp) 
      : timestamp;
  
  if (isNaN(date.getTime())) {
    return 'Invalid time';
  }
  
  try {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (error) {
    return `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
  }
}

/**
 * Format a percentage value
 * @param value - The value to format (0-100 or 0-1)
 * @param normalize - Whether to treat value as decimal (0-1) and convert to percentage
 * @returns Formatted percentage string
 */
export function formatPercentage(value: number | string | undefined | null, normalize = false): string {
  let numValue = ensureNumber(value);
  
  if (normalize && Math.abs(numValue) <= 1) {
    numValue = numValue * 100;
  }
  
  return `${numValue.toFixed(1)}%`;
}

/**
 * Format a number with thousands separators
 * @param value - The number to format
 * @param decimals - Number of decimal places (default: 0)
 * @returns Formatted number string
 */
export function formatNumber(value: number | string | undefined | null, decimals = 0): string {
  const numValue = ensureNumber(value);
  
  try {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(numValue);
  } catch (error) {
    return numValue.toFixed(decimals);
  }
}
