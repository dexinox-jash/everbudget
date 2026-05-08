/**
 * ============================================
 * POLISH & PERFORMANCE - BARREL EXPORT
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Export all polish and performance components:
 * - Skeleton screens for loading states
 * - Virtualized lists for performance
 * - Optimized images with blurhash
 * - Accessibility hooks and providers
 */

// ============================================
// SKELETON SCREENS
// ============================================

export { 
  SkeletonScreen, 
  SkeletonGroup, 
  SkeletonFadeTransition,
} from './SkeletonScreen';

export type { 
  SkeletonScreenProps, 
  SkeletonGroupProps, 
  SkeletonVariant,
} from './SkeletonScreen';

// ============================================
// VIRTUALIZED LISTS
// ============================================

export { 
  VirtualizedTransactionList, 
  DefaultTransactionRow,
  SimpleTransactionList,
} from './VirtualizedTransactionList';

export type { 
  VirtualizedTransactionListProps, 
  TransactionRowProps,
  Transaction,
} from './VirtualizedTransactionList';

// ============================================
// OPTIMIZED IMAGES
// ============================================

export { 
  OptimizedImage, 
  OptimizedImageGrid,
} from './OptimizedImage';

export type { 
  OptimizedImageProps, 
  ImageLoadingState,
} from './OptimizedImage';

// ============================================
// ACCESSIBILITY
// ============================================

export { 
  AccessibilityProvider, 
  useAccessibility,
  SkipLink,
  FocusIndicator,
  withAccessibility,
} from './AccessibilityProvider';

export type { 
  AccessibilityContextValue, 
  AccessibilityProviderProps,
} from './AccessibilityProvider';

// ============================================
// HOOKS
// ============================================

// Reduced motion
export { 
  useReducedMotion, 
  useReducedMotionSync,
  useReducedMotionWithOverride,
  getSafeAnimationProps,
  getSafeTransition,
} from './useReducedMotion';

export type { 
  ReducedMotionOptions, 
  ReducedMotionWithOverrideOptions,
  AnimationProps,
} from './useReducedMotion';

// Focus trap
export { 
  useFocusTrap, 
  useFocusLock,
  FocusTrap,
  focusFirst,
  focusLast,
  isFocusable,
  getNextFocusable,
  getPreviousFocusable,
} from './useFocusTrap';

export type { 
  FocusTrapOptions, 
  FocusTrapReturn,
  FocusLockOptions,
} from './useFocusTrap';

// Announce
export { 
  useAnnounce, 
  Announcer,
  announceLoading,
  announceSuccess,
  announceError,
  announceNavigation,
  announceValidation,
  announceSearchResults,
} from './useAnnounce';

export type { 
  AnnounceOptions, 
  AnnouncePriority,
  Announcement,
  AnnounceState,
  AnnounceReturn,
} from './useAnnounce';

// ============================================
// DEFAULT EXPORT
// ============================================

export { default } from './SkeletonScreen';
