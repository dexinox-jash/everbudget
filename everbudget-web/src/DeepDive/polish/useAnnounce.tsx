/**
 * ============================================
 * USE ANNOUNCE HOOK
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Screen reader announcement system with:
 * - ARIA live region management
 * - Polite vs assertive announcements
 * - Queue management for multiple announcements
 * - Debouncing for rapid updates
 */

import { useState, useCallback, useRef, useEffect } from 'react';

// ============================================
// TYPES
// ============================================

export type AnnouncePriority = 'polite' | 'assertive';

export interface AnnounceOptions {
  /** Priority of the announcement */
  priority?: AnnouncePriority;
  /** Clear previous announcements */
  clearPrevious?: boolean;
  /** Delay before announcing (ms) */
  delay?: number;
  /** Unique ID for deduplication */
  id?: string;
}

export interface Announcement {
  /** Announcement message */
  message: string;
  /** Priority level */
  priority: AnnouncePriority;
  /** Unique identifier */
  id: string;
  /** Timestamp */
  timestamp: number;
}

export interface AnnounceState {
  /** Current polite announcement */
  polite: string;
  /** Current assertive announcement */
  assertive: string;
  /** Queue of pending announcements */
  queue: Announcement[];
}

export interface AnnounceReturn {
  /** Announce a message */
  announce: (message: string, options?: AnnounceOptions) => void;
  /** Announce politely (waits for current speech) */
  announcePolite: (message: string, options?: Omit<AnnounceOptions, 'priority'>) => void;
  /** Announce assertively (interrupts current speech) */
  announceAssertive: (message: string, options?: Omit<AnnounceOptions, 'priority'>) => void;
  /** Clear all announcements */
  clear: () => void;
  /** Current announcement state */
  state: AnnounceState;
}

// ============================================
// CONSTANTS
// ============================================

const DEFAULT_DELAY = 150;
const QUEUE_PROCESS_INTERVAL = 100;
const MAX_QUEUE_SIZE = 10;
const DEDUPLICATION_WINDOW = 1000; // ms

// ============================================
// GLOBAL ANNOUNCEMENT QUEUE (singleton)
// ============================================

type AnnouncementListener = (announcement: Announcement) => void;

class AnnouncementManager {
  private listeners: Set<AnnouncementListener> = new Set();
  private recentAnnouncements: Map<string, number> = new Map();
  private queue: Announcement[] = [];
  private processingInterval: ReturnType<typeof setInterval> | null = null;

  subscribe(listener: AnnouncementListener): () => void {
    this.listeners.add(listener);
    this.startProcessing();
    
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.stopProcessing();
      }
    };
  }

  announce(message: string, options: AnnounceOptions = {}): void {
    const { priority = 'polite', id = message, delay = DEFAULT_DELAY } = options;
    
    // Check for duplicate announcements within window
    const lastAnnounced = this.recentAnnouncements.get(id);
    if (lastAnnounced && Date.now() - lastAnnounced < DEDUPLICATION_WINDOW) {
      return;
    }
    
    // Track this announcement
    this.recentAnnouncements.set(id, Date.now());
    
    // Clean up old entries periodically
    if (this.recentAnnouncements.size > MAX_QUEUE_SIZE * 2) {
      const now = Date.now();
      this.recentAnnouncements.forEach((timestamp, key) => {
        if (now - timestamp > DEDUPLICATION_WINDOW * 2) {
          this.recentAnnouncements.delete(key);
        }
      });
    }
    
    // Create announcement
    const announcement: Announcement = {
      message,
      priority,
      id: `${id}-${Date.now()}`,
      timestamp: Date.now(),
    };
    
    // Add to queue with delay
    setTimeout(() => {
      this.queue.push(announcement);
      this.processQueue();
    }, delay);
  }

  private processQueue(): void {
    // Process assertive announcements first
    const assertiveIndex = this.queue.findIndex(a => a.priority === 'assertive');
    
    if (assertiveIndex !== -1) {
      const announcement = this.queue.splice(assertiveIndex, 1)[0];
      this.notifyListeners(announcement);
      return;
    }
    
    // Then process polite announcements
    if (this.queue.length > 0) {
      const announcement = this.queue.shift()!;
      this.notifyListeners(announcement);
    }
  }

  private startProcessing(): void {
    if (this.processingInterval) return;
    
    this.processingInterval = setInterval(() => {
      if (this.queue.length > 0) {
        this.processQueue();
      }
    }, QUEUE_PROCESS_INTERVAL);
  }

  private stopProcessing(): void {
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = null;
    }
  }

  private notifyListeners(announcement: Announcement): void {
    this.listeners.forEach(listener => {
      try {
        listener(announcement);
      } catch (error) {
        console.error('Announcement listener error:', error);
      }
    });
  }

  clear(): void {
    this.queue = [];
    this.recentAnnouncements.clear();
  }
}

const announcementManager = new AnnouncementManager();

// ============================================
// HOOK: useAnnounce
// ============================================

export function useAnnounce(): AnnounceReturn {
  const [state, setState] = useState<AnnounceState>({
    polite: '',
    assertive: '',
    queue: [],
  });
  
  // Subscribe to announcement manager
  useEffect(() => {
    return announcementManager.subscribe((announcement) => {
      setState(prev => ({
        ...prev,
        [announcement.priority]: announcement.message,
        queue: [...prev.queue, announcement].slice(-MAX_QUEUE_SIZE),
      }));
    });
  }, []);
  
  // Announce function
  const announce = useCallback((message: string, options?: AnnounceOptions) => {
    announcementManager.announce(message, options);
  }, []);
  
  // Polite announcement
  const announcePolite = useCallback((message: string, options?: Omit<AnnounceOptions, 'priority'>) => {
    announcementManager.announce(message, { ...options, priority: 'polite' });
  }, []);
  
  // Assertive announcement
  const announceAssertive = useCallback((message: string, options?: Omit<AnnounceOptions, 'priority'>) => {
    announcementManager.announce(message, { ...options, priority: 'assertive' });
  }, []);
  
  // Clear announcements
  const clear = useCallback(() => {
    announcementManager.clear();
    setState({ polite: '', assertive: '', queue: [] });
  }, []);
  
  return {
    announce,
    announcePolite,
    announceAssertive,
    clear,
    state,
  };
}

// ============================================
// COMPONENT: Announcer (live region provider)
// ============================================

interface AnnouncerProps {
  /** Child components */
  children: React.ReactNode;
  /** Additional CSS class */
  className?: string;
  /** Politeness level for default region */
  defaultPriority?: AnnouncePriority;
}

export const Announcer: React.FC<AnnouncerProps> = ({
  children,
  className = '',
  defaultPriority = 'polite',
}) => {
  const [politeMessage, setPoliteMessage] = useState('');
  const [assertiveMessage, setAssertiveMessage] = useState('');
  const politeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const assertiveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  // Subscribe to announcements
  useEffect(() => {
    return announcementManager.subscribe((announcement) => {
      if (announcement.priority === 'polite') {
        // Clear previous timeout
        if (politeTimeoutRef.current) {
          clearTimeout(politeTimeoutRef.current);
        }
        
        setPoliteMessage(announcement.message);
        
        // Clear after announcement is read
        politeTimeoutRef.current = setTimeout(() => {
          setPoliteMessage('');
        }, 1000);
      } else {
        // Clear previous timeout
        if (assertiveTimeoutRef.current) {
          clearTimeout(assertiveTimeoutRef.current);
        }
        
        setAssertiveMessage(announcement.message);
        
        // Clear after announcement is read
        assertiveTimeoutRef.current = setTimeout(() => {
          setAssertiveMessage('');
        }, 1000);
      }
    });
  }, []);
  
  // Cleanup timeouts
  useEffect(() => {
    return () => {
      if (politeTimeoutRef.current) clearTimeout(politeTimeoutRef.current);
      if (assertiveTimeoutRef.current) clearTimeout(assertiveTimeoutRef.current);
    };
  }, []);
  
  return (
    <>
      {/* Live regions - visually hidden but accessible to screen readers */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={`sr-only ${className}`}
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          borderWidth: 0,
        }}
      >
        {politeMessage}
      </div>
      <div
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        className={`sr-only ${className}`}
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          borderWidth: 0,
        }}
      >
        {assertiveMessage}
      </div>
      {children}
    </>
  );
};

// ============================================
// UTILITY: Predefined announcement helpers
// ============================================

/**
 * Announce a loading state
 */
export function announceLoading(itemName: string): void {
  announcementManager.announce(`Loading ${itemName}`, { priority: 'polite' });
}

/**
 * Announce a successful action
 */
export function announceSuccess(action: string, itemName?: string): void {
  const message = itemName 
    ? `${action} ${itemName} successfully`
    : `${action} successfully`;
  announcementManager.announce(message, { priority: 'polite' });
}

/**
 * Announce an error
 */
export function announceError(error: string, action?: string): void {
  const message = action 
    ? `Error ${action}: ${error}`
    : `Error: ${error}`;
  announcementManager.announce(message, { priority: 'assertive' });
}

/**
 * Announce navigation
 */
export function announceNavigation(pageName: string): void {
  announcementManager.announce(`Navigated to ${pageName}`, { priority: 'polite' });
}

/**
 * Announce form validation
 */
export function announceValidation(errors: string[]): void {
  if (errors.length === 0) {
    announcementManager.announce('Form is valid', { priority: 'polite' });
  } else {
    const message = errors.length === 1 
      ? `Form error: ${errors[0]}`
      : `Form has ${errors.length} errors: ${errors.join(', ')}`;
    announcementManager.announce(message, { priority: 'assertive' });
  }
}

/**
 * Announce search results
 */
export function announceSearchResults(query: string, count: number): void {
  const message = count === 0 
    ? `No results found for "${query}"`
    : count === 1 
      ? `1 result found for "${query}"`
      : `${count} results found for "${query}"`;
  announcementManager.announce(message, { priority: 'polite' });
}

// ============================================
// EXPORTS
// ============================================

export default useAnnounce;
