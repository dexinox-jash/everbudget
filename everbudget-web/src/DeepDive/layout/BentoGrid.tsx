/**
 * ============================================
 * BENTO GRID - RESPONSIVE DASHBOARD GRID
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * A responsive masonry-style dashboard grid with:
 * - Auto-responsive column layout
 * - Drag-to-reorder support
 * - LocalStorage persistence
 * - Multiple card types
 */

import React, {
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  createContext,
  useContext,
  Children,
  isValidElement,
  cloneElement,
} from 'react';
import {
  motion,
  Reorder,
  AnimatePresence,
  useDragControls,
  PanInfo,
} from 'framer-motion';
import { useBreakpoint, useReducedMotion } from './useResponsive';

// ============================================
// TYPES
// ============================================

export type CardType = 'hero' | 'stat' | 'chart' | 'list' | 'goal' | 'default';

export interface BentoCardConfig {
  id: string;
  type: CardType;
  colSpan?: number;
  rowSpan?: number;
  order?: number;
}

export interface BentoGridProps {
  /** Grid children (BentoCard components) */
  children: React.ReactNode;
  /** Number of columns (auto-detected if not specified) */
  columns?: number;
  /** Gap between cards */
  gap?: number;
  /** Enable drag-to-reorder */
  draggable?: boolean;
  /** Persist layout to localStorage */
  persistLayout?: boolean;
  /** localStorage key for persistence */
  storageKey?: string;
  /** Callback when order changes */
  onOrderChange?: (order: string[]) => void;
  /** Additional CSS class */
  className?: string;
  /** Maximum content width */
  maxWidth?: number;
  /** Padding around grid */
  padding?: number;
}

export interface BentoCardProps {
  /** Unique identifier (required for drag/reorder) */
  id: string;
  /** Card type determining size */
  type?: CardType;
  /** Custom column span */
  colSpan?: number;
  /** Custom row span */
  rowSpan?: number;
  /** Card content */
  children: React.ReactNode;
  /** Additional CSS class */
  className?: string;
  /** Click handler */
  onClick?: () => void;
  /** Disabled state */
  disabled?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Card title */
  title?: string;
  /** Card subtitle */
  subtitle?: string;
  /** Header action element */
  headerAction?: React.ReactNode;
}

interface BentoGridContextValue {
  draggable: boolean;
  gap: number;
  columns: number;
  reorderItem: (id: string, newIndex: number) => void;
  getItemIndex: (id: string) => number;
}

// ============================================
// CONTEXT
// ============================================

const BentoGridContext = createContext<BentoGridContextValue | null>(null);

// ============================================
// HOOK: useBentoGrid
// ============================================

function useBentoGrid(): BentoGridContextValue {
  const context = useContext(BentoGridContext);
  if (!context) {
    throw new Error('useBentoGrid must be used within BentoGrid');
  }
  return context;
}

// ============================================
// CARD TYPE CONFIGURATIONS
// ============================================

interface CardTypeConfig {
  colSpan: { base: number; md: number; lg: number };
  rowSpan: { base: number; md: number; lg: number };
  minHeight: number;
}

const cardTypeConfigs: Record<CardType, CardTypeConfig> = {
  hero: {
    colSpan: { base: 1, md: 2, lg: 3 },
    rowSpan: { base: 1, md: 1, lg: 1 },
    minHeight: 200,
  },
  stat: {
    colSpan: { base: 1, md: 1, lg: 1 },
    rowSpan: { base: 1, md: 1, lg: 1 },
    minHeight: 140,
  },
  chart: {
    colSpan: { base: 1, md: 2, lg: 2 },
    rowSpan: { base: 1, md: 1, lg: 1 },
    minHeight: 240,
  },
  list: {
    colSpan: { base: 1, md: 1, lg: 1 },
    rowSpan: { base: 2, md: 2, lg: 2 },
    minHeight: 300,
  },
  goal: {
    colSpan: { base: 1, md: 1, lg: 1 },
    rowSpan: { base: 1, md: 1, lg: 1 },
    minHeight: 160,
  },
  default: {
    colSpan: { base: 1, md: 1, lg: 1 },
    rowSpan: { base: 1, md: 1, lg: 1 },
    minHeight: 140,
  },
};

// ============================================
// UTILITY: Get span for breakpoint
// ============================================

function getSpan(
  type: CardType,
  breakpoint: 'base' | 'sm' | 'md' | 'lg' | 'xl',
  customSpan?: number
): number {
  if (customSpan) return customSpan;
  
  const config = cardTypeConfigs[type];
  if (breakpoint === 'base' || breakpoint === 'sm') {
    return config.colSpan.base;
  }
  if (breakpoint === 'md') {
    return config.colSpan.md;
  }
  return config.colSpan.lg;
}

function getRowSpan(
  type: CardType,
  breakpoint: 'base' | 'sm' | 'md' | 'lg' | 'xl',
  customSpan?: number
): number {
  if (customSpan) return customSpan;
  
  const config = cardTypeConfigs[type];
  if (breakpoint === 'base' || breakpoint === 'sm') {
    return config.rowSpan.base;
  }
  if (breakpoint === 'md') {
    return config.rowSpan.md;
  }
  return config.rowSpan.lg;
}

function getMinHeight(type: CardType): number {
  return cardTypeConfigs[type].minHeight;
}

// ============================================
// COMPONENT: BentoCard
// ============================================

export function BentoCard({
  id,
  type = 'default',
  colSpan: customColSpan,
  rowSpan: customRowSpan,
  children,
  className = '',
  onClick,
  disabled = false,
  loading = false,
  title,
  subtitle,
  headerAction,
}: BentoCardProps) {
  const { draggable, gap, columns } = useBentoGrid();
  const { breakpoint } = useBreakpoint();
  const prefersReducedMotion = useReducedMotion();
  const dragControls = useDragControls();
  const [isDragging, setIsDragging] = useState(false);

  // Calculate spans based on breakpoint
  const colSpan = getSpan(type, breakpoint, customColSpan);
  const rowSpan = getRowSpan(type, breakpoint, customRowSpan);
  const minHeight = getMinHeight(type);

  // Clamp colSpan to available columns
  const effectiveColSpan = Math.min(colSpan, columns);

  // Card styles
  const cardStyle: React.CSSProperties = {
    gridColumn: `span ${effectiveColSpan}`,
    gridRow: `span ${rowSpan}`,
    minHeight,
    cursor: draggable ? (isDragging ? 'grabbing' : 'grab') : onClick ? 'pointer' : 'default',
  };

  // Animation variants
  const cardVariants = {
    initial: { opacity: 0, y: 20, scale: 0.95 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 25,
        mass: 0.8,
      },
    },
    exit: {
      opacity: 0,
      scale: 0.9,
      transition: { duration: 0.2 },
    },
    drag: {
      scale: 1.02,
      zIndex: 100,
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
    },
  };

  // Handle drag start
  const handleDragStart = () => {
    setIsDragging(true);
  };

  // Handle drag end
  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDragging(false);
  };

  // Card content
  const cardContent = (
    <>
      {/* Loading shimmer */}
      {loading && (
        <div
          className="bento-card-shimmer"
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.05) 50%, transparent 100%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.5s infinite',
            borderRadius: 'inherit',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Header */}
      {(title || subtitle || headerAction) && (
        <div
          className="bento-card-header"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            marginBottom: 16,
            paddingBottom: title || subtitle ? 12 : 0,
            borderBottom: title || subtitle ? '1px solid rgba(255,255,255,0.06)' : 'none',
          }}
        >
          <div>
            {title && (
              <h3
                style={{
                  margin: 0,
                  fontSize: 'clamp(1rem, 2.5vw, 1.125rem)',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  letterSpacing: '-0.01em',
                }}
              >
                {title}
              </h3>
            )}
            {subtitle && (
              <p
                style={{
                  margin: '4px 0 0',
                  fontSize: 'clamp(0.75rem, 2vw, 0.875rem)',
                  color: 'rgba(255,255,255,0.48)',
                }}
              >
                {subtitle}
              </p>
            )}
          </div>
          {headerAction && (
            <div style={{ flexShrink: 0 }}>{headerAction}</div>
          )}
        </div>
      )}

      {/* Content */}
      <div className="bento-card-content" style={{ flex: 1, position: 'relative' }}>
        {children}
      </div>

      {/* Drag handle indicator */}
      {draggable && (
        <div
          className="bento-card-drag-handle"
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            width: 20,
            height: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: isDragging ? 1 : 0.3,
            transition: 'opacity 0.2s',
            pointerEvents: 'none',
          }}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            style={{ opacity: 0.5 }}
          >
            <circle cx="2" cy="2" r="1.5" fill="currentColor" />
            <circle cx="6" cy="2" r="1.5" fill="currentColor" />
            <circle cx="10" cy="2" r="1.5" fill="currentColor" />
            <circle cx="2" cy="6" r="1.5" fill="currentColor" />
            <circle cx="6" cy="6" r="1.5" fill="currentColor" />
            <circle cx="10" cy="6" r="1.5" fill="currentColor" />
            <circle cx="2" cy="10" r="1.5" fill="currentColor" />
            <circle cx="6" cy="10" r="1.5" fill="currentColor" />
            <circle cx="10" cy="10" r="1.5" fill="currentColor" />
          </svg>
        </div>
      )}
    </>
  );

  // Render as Reorder.Item if draggable
  if (draggable) {
    return (
      <Reorder.Item
        value={id}
        dragListener={false}
        dragControls={dragControls}
        style={cardStyle}
        whileDrag={prefersReducedMotion ? undefined : { scale: 1.02, zIndex: 100 }}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <motion.div
          layoutId={id}
          variants={prefersReducedMotion ? undefined : cardVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className={`glass-card bento-card ${className}`}
          onClick={!isDragging ? onClick : undefined}
          style={{
            width: '100%',
            height: '100%',
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            opacity: disabled ? 0.5 : 1,
            pointerEvents: disabled ? 'none' : 'auto',
          }}
        >
          {cardContent}
        </motion.div>
      </Reorder.Item>
    );
  }

  // Regular card (non-draggable)
  return (
    <motion.div
      layoutId={id}
      variants={prefersReducedMotion ? undefined : cardVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={`glass-card bento-card ${className}`}
      onClick={onClick}
      style={{
        ...cardStyle,
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        opacity: disabled ? 0.5 : 1,
        pointerEvents: disabled ? 'none' : 'auto',
      }}
    >
      {cardContent}
    </motion.div>
  );
}

// ============================================
// COMPONENT: BentoGrid
// ============================================

export function BentoGrid({
  children,
  columns: propColumns,
  gap: propGap,
  draggable = false,
  persistLayout = false,
  storageKey = 'bento-grid-layout',
  onOrderChange,
  className = '',
  maxWidth = 1440,
  padding = 0,
}: BentoGridProps) {
  const { breakpoint, width } = useBreakpoint();
  const prefersReducedMotion = useReducedMotion();
  
  // Determine gap based on breakpoint
  const gap = propGap ?? (breakpoint === 'base' ? 16 : breakpoint === 'md' ? 24 : 32);
  
  // Determine columns based on breakpoint
  const columns = propColumns ?? (breakpoint === 'base' ? 1 : breakpoint === 'md' ? 2 : 3);

  // Extract child IDs for reordering
  const childArray = useMemo(() => Children.toArray(children), [children]);
  const initialOrder = useMemo(
    () => childArray.map((child, index) => 
      isValidElement(child) ? child.props.id || `item-${index}` : `item-${index}`
    ),
    [childArray]
  );

  // Load saved order from localStorage
  const [itemOrder, setItemOrder] = useState<string[]>(() => {
    if (persistLayout && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          // Validate that all items exist
          if (Array.isArray(parsed) && parsed.every(id => initialOrder.includes(id))) {
            return parsed;
          }
        }
      } catch {
        // Ignore localStorage errors
      }
    }
    return initialOrder;
  });

  // Save order to localStorage when it changes
  useEffect(() => {
    if (persistLayout && typeof window !== 'undefined') {
      try {
        localStorage.setItem(storageKey, JSON.stringify(itemOrder));
      } catch {
        // Ignore localStorage errors
      }
    }
    onOrderChange?.(itemOrder);
  }, [itemOrder, persistLayout, storageKey, onOrderChange]);

  // Reorder handler
  const reorderItem = useCallback((id: string, newIndex: number) => {
    setItemOrder(prev => {
      const oldIndex = prev.indexOf(id);
      if (oldIndex === -1) return prev;
      
      const newOrder = [...prev];
      newOrder.splice(oldIndex, 1);
      newOrder.splice(newIndex, 0, id);
      return newOrder;
    });
  }, []);

  // Get item index
  const getItemIndex = useCallback((id: string) => itemOrder.indexOf(id), [itemOrder]);

  // Context value
  const contextValue = useMemo(
    () => ({
      draggable,
      gap,
      columns,
      reorderItem,
      getItemIndex,
    }),
    [draggable, gap, columns, reorderItem, getItemIndex]
  );

  // Sort children based on order
  const sortedChildren = useMemo(() => {
    const childMap = new Map(
      childArray.map((child, index) => [
        isValidElement(child) ? child.props.id || `item-${index}` : `item-${index}`,
        child,
      ])
    );
    return itemOrder.map(id => childMap.get(id)).filter(Boolean);
  }, [childArray, itemOrder]);

  // Grid styles
  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: `repeat(${columns}, 1fr)`,
    gap,
    width: '100%',
    maxWidth,
    margin: '0 auto',
    padding,
  };

  // Container animation
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1,
      },
    },
  };

  return (
    <BentoGridContext.Provider value={contextValue}>
      {draggable ? (
        <Reorder.Group
          axis="y"
          values={itemOrder}
          onReorder={setItemOrder}
          className={`bento-grid ${className}`}
          style={gridStyle}
          as="div"
        >
          {sortedChildren.map((child, index) => {
            if (!isValidElement(child)) return null;
            const id = child.props.id || `item-${index}`;
            return (
              <React.Fragment key={id}>
                {cloneElement(child as React.ReactElement<BentoCardProps>, {
                  id,
                })}
              </React.Fragment>
            );
          })}
        </Reorder.Group>
      ) : (
        <motion.div
          className={`bento-grid ${className}`}
          style={gridStyle}
          variants={prefersReducedMotion ? undefined : containerVariants}
          initial="hidden"
          animate="visible"
        >
          <AnimatePresence mode="popLayout">
            {sortedChildren.map((child, index) => {
              if (!isValidElement(child)) return null;
              const id = child.props.id || `item-${index}`;
              return (
                <React.Fragment key={id}>
                  {cloneElement(child as React.ReactElement<BentoCardProps>, {
                    id,
                  })}
                </React.Fragment>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </BentoGridContext.Provider>
  );
}

// ============================================
// COMPONENT: BentoHero
// ============================================

interface BentoHeroProps extends Omit<BentoCardProps, 'type'> {}

export function BentoHero(props: BentoHeroProps) {
  return <BentoCard {...props} type="hero" />;
}

// ============================================
// COMPONENT: BentoStat
// ============================================

interface BentoStatProps extends Omit<BentoCardProps, 'type'> {}

export function BentoStat(props: BentoStatProps) {
  return <BentoCard {...props} type="stat" />;
}

// ============================================
// COMPONENT: BentoChart
// ============================================

interface BentoChartProps extends Omit<BentoCardProps, 'type'> {}

export function BentoChart(props: BentoChartProps) {
  return <BentoCard {...props} type="chart" />;
}

// ============================================
// COMPONENT: BentoList
// ============================================

interface BentoListProps extends Omit<BentoCardProps, 'type'> {}

export function BentoList(props: BentoListProps) {
  return <BentoCard {...props} type="list" />;
}

// ============================================
// COMPONENT: BentoGoal
// ============================================

interface BentoGoalProps extends Omit<BentoCardProps, 'type'> {}

export function BentoGoal(props: BentoGoalProps) {
  return <BentoCard {...props} type="goal" />;
}

// ============================================
// EXPORTS
// ============================================

export default BentoGrid;
