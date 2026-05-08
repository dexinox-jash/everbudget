/**
 * ============================================
 * LAYOUT SYSTEM EXPORTS
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Central export file for all layout components.
 */

// ============================================
// RESPONSIVE HOOKS
// ============================================

export {
  useBreakpoint,
  useIsMobile,
  useIsTablet,
  useIsDesktop,
  useWindowSize,
  useMediaQuery,
  useOrientation,
  useReducedMotion,
  useHover,
  usePointerType,
  useTouchDevice,
  breakpoints,
  getBreakpoint,
} from './useResponsive';

export type {
  Breakpoint,
  PointerType,
} from './useResponsive';

// ============================================
// SAFE AREA
// ============================================

export {
  SafeAreaProvider,
  SafeArea,
  SafeAreaView,
  SafeTop,
  SafeBottom,
  SafePadding,
  useSafeArea,
} from './SafeArea';

export type {
  SafeAreaInsets,
  PlatformInfo,
  SafeAreaProviderProps,
  SafeAreaProps,
  SafeAreaViewProps,
} from './SafeArea';

// ============================================
// PAGE TRANSITIONS
// ============================================

export {
  PageTransitionProvider,
  PageTransition,
  SharedElement,
  AnimatedRoute,
  StaggerContainer,
  StaggerItem,
  usePageTransition,
  useNavigateWithDirection,
  defaultSpring,
  gentleSpring,
  snappySpring,
  bouncySpring,
} from './PageTransition';

export type {
  TransitionDirection,
  TransitionType,
  PageTransitionConfig,
  PageTransitionProviderProps,
  PageTransitionProps,
  StaggerContainerProps,
  StaggerItemProps,
} from './PageTransition';

// ============================================
// ORBITAL NAVIGATION
// ============================================

export {
  OrbitalNav,
  OrbitalNavCompact,
  defaultNavItems,
} from './OrbitalNav';

export type {
  NavItemId,
  NavItem,
  OrbitalNavProps,
  OrbitalNavCompactProps,
} from './OrbitalNav';

// ============================================
// BENTO GRID
// ============================================

export {
  BentoGrid,
  BentoCard,
  BentoHero,
  BentoStat,
  BentoChart,
  BentoList,
  BentoGoal,
} from './BentoGrid';

export type {
  CardType,
  BentoCardConfig,
  BentoGridProps,
  BentoCardProps,
} from './BentoGrid';

// ============================================
// MAIN LAYOUT
// ============================================

export {
  Layout,
  SimpleLayout,
} from './Layout';

export type {
  LayoutProps,
  SimpleLayoutProps,
} from './Layout';

// ============================================
// DEFAULT EXPORT
// ============================================

export { default } from './Layout';
