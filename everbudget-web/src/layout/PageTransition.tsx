/**
 * ============================================
 * PAGE TRANSITION WRAPPER
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Framer Motion powered page transitions with
 * spring physics, shared element transitions,
 * and direction-aware animations.
 */

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence, Variants, Transition, Spring } from 'framer-motion';
import { useReducedMotion } from './useResponsive';

// ============================================
// TYPES
// ============================================

export type TransitionDirection = 'forward' | 'backward' | 'up' | 'down' | 'none';
export type TransitionType = 'slide' | 'fade' | 'scale' | 'morph' | 'none';

export interface PageTransitionConfig {
  /** Animation type */
  type: TransitionType;
  /** Direction of transition */
  direction: TransitionDirection;
  /** Spring physics configuration */
  spring?: Spring;
  /** Duration for non-spring transitions */
  duration?: number;
  /** Custom variants */
  variants?: Variants;
}

interface SharedElementConfig {
  id: string;
  sourceRect: DOMRect;
  targetRect: DOMRect;
}

interface PageTransitionContextValue {
  /** Current transition direction */
  direction: TransitionDirection;
  /** Set transition direction */
  setDirection: (direction: TransitionDirection) => void;
  /** Register a shared element */
  registerSharedElement: (id: string, element: HTMLElement) => void;
  /** Start shared element transition */
  startSharedTransition: (fromId: string, toId: string) => void;
  /** Is a shared transition in progress */
  isSharedTransitioning: boolean;
}

// ============================================
// DEFAULT SPRING CONFIGURATION
// ============================================

export const defaultSpring: Spring = {
  type: 'spring',
  stiffness: 300,
  damping: 30,
  mass: 0.8,
};

export const gentleSpring: Spring = {
  type: 'spring',
  stiffness: 200,
  damping: 25,
  mass: 1,
};

export const snappySpring: Spring = {
  type: 'spring',
  stiffness: 400,
  damping: 35,
  mass: 0.6,
};

export const bouncySpring: Spring = {
  type: 'spring',
  stiffness: 300,
  damping: 20,
  mass: 0.8,
};

// ============================================
// CONTEXT
// ============================================

const PageTransitionContext = createContext<PageTransitionContextValue | null>(null);

// ============================================
// HOOK: usePageTransition
// ============================================

export function usePageTransition(): PageTransitionContextValue {
  const context = useContext(PageTransitionContext);
  if (!context) {
    throw new Error('usePageTransition must be used within PageTransitionProvider');
  }
  return context;
}

// ============================================
// VARIANTS GENERATORS
// ============================================

function createSlideVariants(direction: TransitionDirection): Variants {
  const distance = 100;
  
  const getEnterTransform = () => {
    switch (direction) {
      case 'forward': return { x: distance, opacity: 0 };
      case 'backward': return { x: -distance, opacity: 0 };
      case 'up': return { y: distance, opacity: 0 };
      case 'down': return { y: -distance, opacity: 0 };
      default: return { opacity: 0 };
    }
  };

  const getExitTransform = () => {
    switch (direction) {
      case 'forward': return { x: -distance, opacity: 0 };
      case 'backward': return { x: distance, opacity: 0 };
      case 'up': return { y: -distance, opacity: 0 };
      case 'down': return { y: distance, opacity: 0 };
      default: return { opacity: 0 };
    }
  };

  return {
    initial: getEnterTransform(),
    animate: { x: 0, y: 0, opacity: 1 },
    exit: getExitTransform(),
  };
}

function createFadeVariants(): Variants {
  return {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  };
}

function createScaleVariants(): Variants {
  return {
    initial: { scale: 0.95, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 1.02, opacity: 0 },
  };
}

function createMorphVariants(): Variants {
  return {
    initial: { scale: 0.8, opacity: 0, borderRadius: '50%' },
    animate: { scale: 1, opacity: 1, borderRadius: '24px' },
    exit: { scale: 0.9, opacity: 0, borderRadius: '50%' },
  };
}

function getVariants(type: TransitionType, direction: TransitionDirection): Variants {
  switch (type) {
    case 'slide': return createSlideVariants(direction);
    case 'fade': return createFadeVariants();
    case 'scale': return createScaleVariants();
    case 'morph': return createMorphVariants();
    default: return createFadeVariants();
  }
}

// ============================================
// COMPONENT: PageTransitionProvider
// ============================================

interface PageTransitionProviderProps {
  children: React.ReactNode;
  /** Default transition configuration */
  defaultConfig?: Partial<PageTransitionConfig>;
}

export function PageTransitionProvider({
  children,
  defaultConfig = {},
}: PageTransitionProviderProps) {
  const [direction, setDirection] = useState<TransitionDirection>('forward');
  const [sharedElements, setSharedElements] = useState<Map<string, HTMLElement>>(new Map());
  const [isSharedTransitioning, setIsSharedTransitioning] = useState(false);

  const registerSharedElement = useCallback((id: string, element: HTMLElement) => {
    setSharedElements(prev => new Map(prev).set(id, element));
  }, []);

  const startSharedTransition = useCallback((fromId: string, toId: string) => {
    const fromElement = sharedElements.get(fromId);
    const toElement = sharedElements.get(toId);
    
    if (!fromElement || !toElement) return;

    setIsSharedTransitioning(true);
    
    // Get bounding rects for FLIP animation
    const fromRect = fromElement.getBoundingClientRect();
    const toRect = toElement.getBoundingClientRect();

    // Store for animation (would be used by SharedElement component)
    // This is a simplified version - full implementation would use FLIP
    
    setTimeout(() => {
      setIsSharedTransitioning(false);
    }, 500);
  }, [sharedElements]);

  const value = useMemo(
    () => ({
      direction,
      setDirection,
      registerSharedElement,
      startSharedTransition,
      isSharedTransitioning,
    }),
    [direction, registerSharedElement, startSharedTransition, isSharedTransitioning]
  );

  return (
    <PageTransitionContext.Provider value={value}>
      {children}
    </PageTransitionContext.Provider>
  );
}

// ============================================
// COMPONENT: PageTransition
// ============================================

interface PageTransitionProps {
  children: React.ReactNode;
  /** Unique key for the page */
  pageKey: string;
  /** Transition type */
  type?: TransitionType;
  /** Transition direction */
  direction?: TransitionDirection;
  /** Custom spring configuration */
  spring?: Spring;
  /** Custom duration (for non-spring) */
  duration?: number;
  /** Custom variants */
  variants?: Variants;
  /** Additional CSS class */
  className?: string;
  /** Mode for AnimatePresence */
  mode?: 'wait' | 'sync' | 'popLayout';
  /** Enable GPU acceleration */
  gpuAccelerated?: boolean;
}

export function PageTransition({
  children,
  pageKey,
  type = 'slide',
  direction: propDirection,
  spring = defaultSpring,
  duration,
  variants: customVariants,
  className = '',
  mode = 'wait',
  gpuAccelerated = true,
}: PageTransitionProps) {
  const { direction: contextDirection } = usePageTransition();
  const prefersReducedMotion = useReducedMotion();

  const effectiveDirection = propDirection || contextDirection;
  
  // Get variants based on type and direction
  const variants = customVariants || getVariants(type, effectiveDirection);

  // Build transition config
  const transition: Transition = useMemo(() => {
    if (prefersReducedMotion) {
      return { duration: 0 };
    }
    
    if (duration) {
      return { duration, ease: [0.4, 0, 0.2, 1] };
    }
    
    return spring;
  }, [spring, duration, prefersReducedMotion]);

  // GPU acceleration styles
  const gpuStyles: React.CSSProperties = gpuAccelerated
    ? {
        transform: 'translateZ(0)',
        willChange: 'transform, opacity',
        backfaceVisibility: 'hidden',
      }
    : {};

  return (
    <AnimatePresence mode={mode} initial={false}>
      <motion.div
        key={pageKey}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={variants}
        transition={transition}
        className={className}
        style={{
          width: '100%',
          height: '100%',
          ...gpuStyles,
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

// ============================================
// COMPONENT: SharedElement
// ============================================

interface SharedElementProps {
  id: string;
  children: React.ReactNode;
  /** Additional CSS class */
  className?: string;
}

export function SharedElement({ id, children, className = '' }: SharedElementProps) {
  const { registerSharedElement } = usePageTransition();
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (ref.current) {
      registerSharedElement(id, ref.current);
    }
  }, [id, registerSharedElement]);

  return (
    <div ref={ref} className={className} data-shared-element={id}>
      {children}
    </div>
  );
}

// ============================================
// COMPONENT: AnimatedRoute
// ============================================

interface AnimatedRouteProps {
  children: React.ReactNode;
  path: string;
  currentPath: string;
  /** Transition configuration */
  transition?: Partial<PageTransitionConfig>;
}

export function AnimatedRoute({
  children,
  path,
  currentPath,
  transition = {},
}: AnimatedRouteProps) {
  const isMatch = currentPath === path || currentPath.startsWith(path + '/');
  
  if (!isMatch) return null;

  return (
    <PageTransition
      pageKey={path}
      type={transition.type || 'slide'}
      direction={transition.direction}
      spring={transition.spring}
      duration={transition.duration}
      variants={transition.variants}
    >
      {children}
    </PageTransition>
  );
}

// ============================================
// COMPONENT: StaggerContainer
// ============================================

interface StaggerContainerProps {
  children: React.ReactNode;
  /** Stagger delay between children (in seconds) */
  staggerDelay?: number;
  /** Initial delay before starting */
  initialDelay?: number;
  /** Additional CSS class */
  className?: string;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: defaultSpring,
  },
};

export function StaggerContainer({
  children,
  staggerDelay = 0.1,
  initialDelay = 0.1,
  className = '',
}: StaggerContainerProps) {
  const prefersReducedMotion = useReducedMotion();

  const variants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: initialDelay,
      },
    },
  };

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      animate="visible"
    >
      {children}
    </motion.div>
  );
}

// ============================================
// COMPONENT: StaggerItem
// ============================================

interface StaggerItemProps {
  children: React.ReactNode;
  className?: string;
}

export function StaggerItem({ children, className = '' }: StaggerItemProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div className={className} variants={itemVariants}>
      {children}
    </motion.div>
  );
}

// ============================================
// UTILITY: Navigate with Direction
// ============================================

interface NavigateWithDirectionOptions {
  direction?: TransitionDirection;
}

export function useNavigateWithDirection() {
  const { setDirection } = usePageTransition();

  const navigate = useCallback((
    navigateFn: () => void,
    options: NavigateWithDirectionOptions = {}
  ) => {
    const { direction = 'forward' } = options;
    setDirection(direction);
    navigateFn();
  }, [setDirection]);

  return navigate;
}

// ============================================
// EXPORTS
// ============================================

export default PageTransition;
