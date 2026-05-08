/**
 * ============================================
 * MAIN LAYOUT COMPONENT
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Combines SafeArea, OrbitalNav, and content area
 * with proper z-index stacking and scroll handling.
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
import { SafeAreaProvider, SafeAreaView, useSafeArea } from './SafeArea';
import { OrbitalNav, NavItemId, defaultNavItems } from './OrbitalNav';
import { PageTransitionProvider, PageTransition } from './PageTransition';
import { useBreakpoint, useReducedMotion } from './useResponsive';
import { colors } from '../design-system/tokens';

// ============================================
// TYPES
// ============================================

export interface LayoutProps {
  /** Page content */
  children: React.ReactNode;
  /** Currently active tab */
  activeTab?: NavItemId;
  /** Tab change handler */
  onTabChange?: (tab: NavItemId) => void;
  /** Show navigation */
  showNav?: boolean;
  /** Custom navigation items */
  navItems?: typeof defaultNavItems;
  /** Page key for transitions */
  pageKey?: string;
  /** Enable page transitions */
  enableTransitions?: boolean;
  /** Hide nav on scroll down */
  hideNavOnScroll?: boolean;
  /** Additional CSS class for content */
  contentClassName?: string;
  /** Full-width content (no max-width) */
  fullWidth?: boolean;
  /** Custom header element */
  header?: React.ReactNode;
  /** Enable pull-to-refresh indicator */
  pullToRefresh?: boolean;
  /** Callback when pulled to refresh */
  onRefresh?: () => Promise<void>;
}

// ============================================
// COMPONENT: ScrollProgress
// ============================================

function ScrollProgress() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      className="scroll-progress"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 2,
        background: `linear-gradient(90deg, ${colors.primary.cyan}, ${colors.primary.blue})`,
        transformOrigin: '0%',
        scaleX,
        zIndex: 100,
        pointerEvents: 'none',
      }}
    />
  );
}

// ============================================
// COMPONENT: PullToRefresh
// ============================================

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
}

function PullToRefresh({ onRefresh, children }: PullToRefreshProps) {
  const [isPulling, setIsPulling] = useState(false);
  const [pullProgress, setPullProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const startY = useRef(0);
  const prefersReducedMotion = useReducedMotion();

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    // Only trigger at top of page
    if (window.scrollY > 0) return;
    startY.current = e.touches[0].clientY;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (window.scrollY > 0 || startY.current === 0) return;
    
    const currentY = e.touches[0].clientY;
    const diff = currentY - startY.current;
    
    if (diff > 0) {
      const progress = Math.min(diff / 100, 1);
      setPullProgress(progress);
      setIsPulling(progress > 0.3);
    }
  }, []);

  const handleTouchEnd = useCallback(async () => {
    if (isPulling && pullProgress >= 0.8) {
      setIsPulling(true);
      await onRefresh();
    }
    setPullProgress(0);
    setIsPulling(false);
    startY.current = 0;
  }, [isPulling, pullProgress, onRefresh]);

  if (prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ position: 'relative' }}
    >
      {/* Pull indicator */}
      <motion.div
        style={{
          position: 'absolute',
          top: -60,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 40,
          height: 40,
          borderRadius: '50%',
          background: colors.glass[200],
          backdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pullProgress,
          scale: pullProgress,
        }}
        animate={{
          rotate: isPulling ? 180 : 0,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke={colors.primary.cyan}
          strokeWidth="2"
        >
          <path d="M12 5v14M5 12l7-7 7 7" />
        </svg>
      </motion.div>
      
      {children}
    </div>
  );
}

// ============================================
// COMPONENT: MainContent
// ============================================

interface MainContentProps {
  children: React.ReactNode;
  showNav: boolean;
  hideNavOnScroll: boolean;
  contentClassName?: string;
  fullWidth?: boolean;
  header?: React.ReactNode;
  pullToRefresh?: boolean;
  onRefresh?: () => Promise<void>;
}

function MainContent({
  children,
  showNav,
  hideNavOnScroll,
  contentClassName = '',
  fullWidth = false,
  header,
  pullToRefresh = false,
  onRefresh,
}: MainContentProps) {
  const { insets } = useSafeArea();
  const { breakpoint } = useBreakpoint();
  const [navVisible, setNavVisible] = useState(true);
  const lastScrollY = useRef(0);
  const contentRef = useRef<HTMLDivElement>(null);

  // Handle scroll for nav visibility
  useEffect(() => {
    if (!hideNavOnScroll) return;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const diff = currentScrollY - lastScrollY.current;

      // Show nav when scrolling up, hide when scrolling down
      if (diff > 10 && currentScrollY > 100) {
        setNavVisible(false);
      } else if (diff < -10) {
        setNavVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hideNavOnScroll]);

  // Content padding based on nav visibility
  const contentPadding = showNav
    ? {
        paddingBottom: navVisible ? insets.bottom + 140 : insets.bottom + 24,
      }
    : { paddingBottom: insets.bottom + 24 };

  const content = (
    <main
      ref={contentRef}
      className={`layout-content ${contentClassName}`}
      style={{
        flex: 1,
        width: '100%',
        maxWidth: fullWidth ? '100%' : 1440,
        margin: '0 auto',
        paddingTop: insets.top + (header ? 0 : 24),
        paddingLeft: Math.max(insets.left, 16),
        paddingRight: Math.max(insets.right, 16),
        ...contentPadding,
        minHeight: '100vh',
        position: 'relative',
        zIndex: 10,
      }}
    >
      {/* Header */}
      {header && (
        <header
          style={{
            position: 'sticky',
            top: insets.top,
            zIndex: 20,
            paddingTop: 16,
            paddingBottom: 16,
            marginBottom: 16,
          }}
        >
          {header}
        </header>
      )}

      {/* Page content */}
      <div style={{ position: 'relative' }}>
        {children}
      </div>
    </main>
  );

  if (pullToRefresh && onRefresh) {
    return (
      <PullToRefresh onRefresh={onRefresh}>
        {content}
      </PullToRefresh>
    );
  }

  return content;
}

// ============================================
// COMPONENT: LayoutInner
// ============================================

interface LayoutInnerProps extends LayoutProps {}

function LayoutInner({
  children,
  activeTab = 'home',
  onTabChange,
  showNav = true,
  navItems,
  pageKey = 'page',
  enableTransitions = true,
  hideNavOnScroll = false,
  contentClassName,
  fullWidth = false,
  header,
  pullToRefresh = false,
  onRefresh,
}: LayoutInnerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [navVisible, setNavVisible] = useState(true);
  const lastScrollY = useRef(0);

  // Handle scroll for nav visibility
  useEffect(() => {
    if (!hideNavOnScroll) return;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const diff = currentScrollY - lastScrollY.current;

      if (diff > 10 && currentScrollY > 100) {
        setNavVisible(false);
      } else if (diff < -10) {
        setNavVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hideNavOnScroll]);

  // Handle tab change
  const handleTabChange = useCallback((tab: NavItemId) => {
    onTabChange?.(tab);
    
    // Scroll to top on tab change
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [onTabChange, prefersReducedMotion]);

  return (
    <div
      className="layout-root"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: colors.surface,
        position: 'relative',
        overflowX: 'hidden',
      }}
    >
      {/* Background gradient mesh */}
      <div
        className="bg-gradient-mesh"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* Scroll progress indicator */}
      <ScrollProgress />

      {/* Main content area */}
      <MainContent
        showNav={showNav}
        hideNavOnScroll={hideNavOnScroll}
        contentClassName={contentClassName}
        fullWidth={fullWidth}
        header={header}
        pullToRefresh={pullToRefresh}
        onRefresh={onRefresh}
      >
        {enableTransitions && !prefersReducedMotion ? (
          <PageTransition pageKey={pageKey} type="slide">
            {children}
          </PageTransition>
        ) : (
          children
        )}
      </MainContent>

      {/* Floating navigation */}
      <AnimatePresence>
        {showNav && navVisible && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 25,
              mass: 0.8,
            }}
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 50,
              pointerEvents: 'none',
            }}
          >
            <div style={{ pointerEvents: 'auto' }}>
              <OrbitalNav
                activeTab={activeTab}
                onTabChange={handleTabChange}
                items={navItems}
                bottomOffset={24}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom safe area spacer when nav is hidden */}
      {!navVisible && showNav && <div style={{ height: 24 }} />}
    </div>
  );
}

// ============================================
// COMPONENT: Layout (Main Export)
// ============================================

export function Layout(props: LayoutProps) {
  return (
    <SafeAreaProvider minBottomPadding={showNav => showNav ? 80 : 24}>
      <PageTransitionProvider>
        <LayoutInner {...props} />
      </PageTransitionProvider>
    </SafeAreaProvider>
  );
}

// ============================================
// COMPONENT: SimpleLayout
// ============================================

interface SimpleLayoutProps {
  children: React.ReactNode;
  className?: string;
  showNav?: boolean;
  activeTab?: NavItemId;
  onTabChange?: (tab: NavItemId) => void;
}

export function SimpleLayout({
  children,
  className = '',
  showNav = true,
  activeTab = 'home',
  onTabChange,
}: SimpleLayoutProps) {
  return (
    <SafeAreaProvider>
      <div
        className={`simple-layout ${className}`}
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: colors.surface,
        }}
      >
        <SafeAreaView edges={['top', 'left', 'right', 'bottom']}>
          <main style={{ flex: 1, padding: 24 }}>
            {children}
          </main>
        </SafeAreaView>

        {showNav && (
          <OrbitalNav
            activeTab={activeTab}
            onTabChange={onTabChange || (() => {})}
          />
        )}
      </div>
    </SafeAreaProvider>
  );
}

// ============================================
// EXPORTS
// ============================================

export default Layout;
