/**
 * ============================================
 * INSIGHT CARD - Contextual AI Suggestions
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Floating bubble cards that display contextual AI suggestions
 * above the Eve orb. Like iMessage app suggestions with
 * staggered entrance animations and auto-dismiss.
 * 
 * @module InsightCard
 * @requires framer-motion
 * @requires lucide-react
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import {
  X,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Lightbulb,
  Target,
  Wallet,
  PiggyBank,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { colors, spacing, borderRadius, shadows } from '../design-system/tokens';

// ============================================
// TYPES & INTERFACES
// ============================================

export type InsightType = 'saving' | 'spending' | 'alert' | 'tip' | 'goal' | 'budget';

export interface Insight {
  id: string;
  title: string;
  description?: string;
  type: InsightType;
  action?: {
    label: string;
    onClick: () => void;
  };
  dismissAfter?: number; // Auto-dismiss time in ms
  priority?: 'low' | 'medium' | 'high';
  icon?: React.ReactNode;
}

export interface InsightCardProps {
  /** Array of insights to display */
  insights: Insight[];
  /** Callback when an insight is clicked */
  onInsightClick?: (insight: Insight) => void;
  /** Callback when an insight is dismissed */
  onDismiss?: (insightId: string) => void;
  /** Auto-dismiss timeout in ms (default: 8000) */
  autoDismiss?: number;
  /** Maximum number of insights to show at once */
  maxVisible?: number;
  /** Position relative to Eve orb */
  position?: 'above' | 'left' | 'right';
  /** Custom className */
  className?: string;
  /** Whether to show dismiss button */
  showDismissButton?: boolean;
  /** Callback when all insights are dismissed */
  onAllDismissed?: () => void;
}

// ============================================
// CONFIGURATION
// ============================================

const INSIGHT_ICONS: Record<InsightType, React.ElementType> = {
  saving: PiggyBank,
  spending: TrendingDown,
  alert: AlertCircle,
  tip: Lightbulb,
  goal: Target,
  budget: Wallet,
};

const INSIGHT_COLORS: Record<InsightType, { bg: string; border: string; icon: string }> = {
  saving: {
    bg: `${colors.income.mint}15`,
    border: `${colors.income.mint}30`,
    icon: colors.income.mint,
  },
  spending: {
    bg: `${colors.spending.coral}15`,
    border: `${colors.spending.coral}30`,
    icon: colors.spending.coral,
  },
  alert: {
    bg: `${colors.spending.rose}15`,
    border: `${colors.spending.rose}30`,
    icon: colors.spending.rose,
  },
  tip: {
    bg: `${colors.primary.cyan}15`,
    border: `${colors.primary.cyan}30`,
    icon: colors.primary.cyan,
  },
  goal: {
    bg: `${colors.chart.purple}15`,
    border: `${colors.chart.purple}30`,
    icon: colors.chart.purple,
  },
  budget: {
    bg: `${colors.chart.orange}15`,
    border: `${colors.chart.orange}30`,
    icon: colors.chart.orange,
  },
};

// ============================================
// ANIMATION CONFIGURATIONS
// ============================================

/** Container animation for staggered children */
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1,
    },
  },
};

/** Individual insight card animation */
const cardVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.9,
    x: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 25,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    x: -20,
    transition: {
      duration: 0.2,
    },
  },
};

/** Progress bar animation for auto-dismiss */
const progressVariants: Variants = {
  initial: { scaleX: 1 },
  animate: (duration: number) => ({
    scaleX: 0,
    transition: {
      duration: duration / 1000,
      ease: 'linear',
    },
  }),
};

// ============================================
// SUB-COMPONENTS
// ============================================

/**
 * Individual Insight Card
 */
const InsightItem: React.FC<{
  insight: Insight;
  onClick: () => void;
  onDismiss: () => void;
  autoDismiss: number;
  showDismissButton: boolean;
}> = ({ insight, onClick, onDismiss, autoDismiss, showDismissButton }) => {
  const dismissTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const effectiveDismissTime = insight.dismissAfter || autoDismiss;
  const colors = INSIGHT_COLORS[insight.type];
  const IconComponent = insight.icon
    ? () => <>{insight.icon}</>
    : INSIGHT_ICONS[insight.type];

  // Setup auto-dismiss
  useEffect(() => {
    if (effectiveDismissTime > 0 && !isHovered) {
      dismissTimeoutRef.current = setTimeout(() => {
        onDismiss();
      }, effectiveDismissTime);
    }

    return () => {
      if (dismissTimeoutRef.current) {
        clearTimeout(dismissTimeoutRef.current);
      }
    };
  }, [effectiveDismissTime, isHovered, onDismiss]);

  const handleClick = useCallback(() => {
    // Haptic feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([10, 30, 10]);
    }
    onClick();
  }, [onClick]);

  return (
    <motion.div
      variants={cardVariants}
      layout
      className="relative group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
    >
      <motion.button
        onClick={handleClick}
        className="w-full text-left p-4 rounded-2xl transition-all"
        style={{
          background: colors.bg,
          border: `1px solid ${colors.border}`,
          backdropFilter: 'blur(16px)',
        }}
        whileHover={{
          scale: 1.02,
          boxShadow: shadows.glassSm,
        }}
        whileTap={{ scale: 0.98 }}
      >
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${colors.icon}20` }}
          >
            <IconComponent size={20} color={colors.icon} />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={12} color={colors.icon} />
              <span
                className="text-xs font-medium uppercase tracking-wide"
                style={{ color: colors.icon }}
              >
                {insight.type}
              </span>
            </div>
            <h4 className="text-sm font-semibold text-white mb-1 line-clamp-2">
              {insight.title}
            </h4>
            {insight.description && (
              <p
                className="text-xs line-clamp-2"
                style={{ color: colors.text?.tertiary || 'rgba(255,255,255,0.48)' }}
              >
                {insight.description}
              </p>
            )}

            {/* Action button */}
            {insight.action && (
              <div className="flex items-center gap-1 mt-2 text-xs font-medium" style={{ color: colors.icon }}>
                <span>{insight.action.label}</span>
                <ArrowRight size={12} />
              </div>
            )}
          </div>

          {/* Dismiss button */}
          {showDismissButton && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDismiss();
              }}
              className="p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/10"
              aria-label="Dismiss insight"
            >
              <X size={14} color="rgba(255,255,255,0.6)" />
            </button>
          )}
        </div>
      </motion.button>

      {/* Progress bar for auto-dismiss */}
      {effectiveDismissTime > 0 && !isHovered && (
        <motion.div
          className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full origin-left"
          style={{ background: colors.icon }}
          variants={progressVariants}
          initial="initial"
          animate="animate"
          custom={effectiveDismissTime}
        />
      )}
    </motion.div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================

export const InsightCard: React.FC<InsightCardProps> = ({
  insights,
  onInsightClick,
  onDismiss,
  autoDismiss = 8000,
  maxVisible = 3,
  position = 'above',
  className = '',
  showDismissButton = true,
  onAllDismissed,
}) => {
  const [visibleInsights, setVisibleInsights] = useState<Insight[]>([]);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  // Update visible insights when props change
  useEffect(() => {
    const filtered = insights
      .filter((i) => !dismissedIds.has(i.id))
      .slice(0, maxVisible);
    setVisibleInsights(filtered);
  }, [insights, dismissedIds, maxVisible]);

  // Check if all dismissed
  useEffect(() => {
    if (visibleInsights.length === 0 && dismissedIds.size > 0) {
      onAllDismissed?.();
    }
  }, [visibleInsights.length, dismissedIds.size, onAllDismissed]);

  // Handle insight click
  const handleInsightClick = useCallback(
    (insight: Insight) => {
      insight.action?.onClick?.();
      onInsightClick?.(insight);
    },
    [onInsightClick]
  );

  // Handle dismiss
  const handleDismiss = useCallback(
    (insightId: string) => {
      setDismissedIds((prev) => new Set([...prev, insightId]));
      onDismiss?.(insightId);
    },
    [onDismiss]
  );

  // Get position styles
  const getPositionStyles = () => {
    switch (position) {
      case 'left':
        return {
          right: 'calc(100% + 16px)',
          bottom: spacing['6'],
          width: '320px',
        };
      case 'right':
        return {
          left: 'calc(100% + 16px)',
          bottom: spacing['6'],
          width: '320px',
        };
      case 'above':
      default:
        return {
          right: spacing['6'],
          bottom: 'calc(100% + 16px)',
          width: '360px',
        };
    }
  };

  if (visibleInsights.length === 0) {
    return null;
  }

  return (
    <motion.div
      className={`fixed z-40 ${className}`}
      style={{
        ...getPositionStyles(),
        maxWidth: '90vw',
      }}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      role="region"
      aria-label="AI Insights"
    >
      <div className="flex flex-col gap-3">
        <AnimatePresence mode="popLayout">
          {visibleInsights.map((insight) => (
            <InsightItem
              key={insight.id}
              insight={insight}
              onClick={() => handleInsightClick(insight)}
              onDismiss={() => handleDismiss(insight.id)}
              autoDismiss={autoDismiss}
              showDismissButton={showDismissButton}
            />
          ))}
        </AnimatePresence>

        {/* More indicator */}
        {insights.length > maxVisible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center gap-2 py-2"
          >
            <div className="flex gap-1">
              {Array.from({ length: Math.min(insights.length - maxVisible, 3) }).map((_, i) => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: colors.glass[300] }}
                />
              ))}
            </div>
            <span className="text-xs" style={{ color: colors.text.tertiary }}>
              {insights.length - maxVisible} more
            </span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

// ============================================
// HOOK FOR INSIGHT MANAGEMENT
// ============================================

export interface UseInsightsOptions {
  maxInsights?: number;
  autoDismiss?: number;
}

export const useInsights = (options: UseInsightsOptions = {}) => {
  const { maxInsights = 10, autoDismiss = 8000 } = options;
  const [insights, setInsights] = useState<Insight[]>([]);

  const addInsight = useCallback(
    (insight: Omit<Insight, 'id'>) => {
      const newInsight: Insight = {
        ...insight,
        id: `insight-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };

      setInsights((prev) => {
        const updated = [newInsight, ...prev].slice(0, maxInsights);
        return updated;
      });

      return newInsight.id;
    },
    [maxInsights]
  );

  const removeInsight = useCallback((id: string) => {
    setInsights((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clearInsights = useCallback(() => {
    setInsights([]);
  }, []);

  const updateInsight = useCallback(
    (id: string, updates: Partial<Insight>) => {
      setInsights((prev) =>
        prev.map((i) => (i.id === id ? { ...i, ...updates } : i))
      );
    },
    []
  );

  return {
    insights,
    addInsight,
    removeInsight,
    clearInsights,
    updateInsight,
  };
};

// ============================================
// DISPLAY NAME
// ============================================

InsightCard.displayName = 'InsightCard';

export default InsightCard;
