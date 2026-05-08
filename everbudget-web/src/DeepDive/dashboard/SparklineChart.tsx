/**
 * ============================================
 * SPARKLINE CHART COMPONENT
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Lightweight SVG-based sparkline chart with:
 * - Gradient stroke animation
 * - Responsive sizing
 * - No external chart library dependencies
 * - 60fps GPU-accelerated animations
 */

import React, { useMemo, useRef, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { colors } from '../design-system/tokens';

// ============================================
// TYPES
// ============================================

export interface SparklineChartProps {
  /** Data points array */
  data: number[];
  /** Container width (defaults to 100%) */
  width?: number | string;
  /** Container height */
  height?: number;
  /** Gradient start color */
  gradientStart?: string;
  /** Gradient end color */
  gradientEnd?: string;
  /** Whether to animate the draw-in */
  animated?: boolean;
  /** Animation duration in seconds */
  animationDuration?: number;
  /** Stroke width */
  strokeWidth?: number;
  /** Show area fill below line */
  showArea?: boolean;
  /** Area fill opacity */
  areaOpacity?: number;
  /** Additional CSS class */
  className?: string;
  /** Smooth curve (bezier) vs straight lines */
  smooth?: boolean;
  /** Show dots at data points */
  showDots?: boolean;
  /** Dot size */
  dotSize?: number;
  /** Padding around the chart */
  padding?: number;
}

// ============================================
// SVG PATH GENERATION
// ============================================

/**
 * Generate smooth bezier curve path from data points
 */
function generateSmoothPath(
  data: number[],
  width: number,
  height: number,
  padding: number
): string {
  if (data.length < 2) return '';

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  // Scale data points
  const points = data.map((value, index) => ({
    x: padding + (index / (data.length - 1)) * chartWidth,
    y: padding + chartHeight - ((value - min) / range) * chartHeight,
  }));

  // Generate bezier path
  let path = `M ${points[0].x} ${points[0].y}`;

  for (let i = 0; i < points.length - 1; i++) {
    const current = points[i];
    const next = points[i + 1];

    // Control points for smooth curve
    const cp1x = current.x + (next.x - current.x) * 0.5;
    const cp1y = current.y;
    const cp2x = current.x + (next.x - current.x) * 0.5;
    const cp2y = next.y;

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${next.x} ${next.y}`;
  }

  return path;
}

/**
 * Generate straight line path from data points
 */
function generateLinePath(
  data: number[],
  width: number,
  height: number,
  padding: number
): string {
  if (data.length < 2) return '';

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  let path = '';

  data.forEach((value, index) => {
    const x = padding + (index / (data.length - 1)) * chartWidth;
    const y = padding + chartHeight - ((value - min) / range) * chartHeight;

    if (index === 0) {
      path += `M ${x} ${y}`;
    } else {
      path += ` L ${x} ${y}`;
    }
  });

  return path;
}

/**
 * Generate area path (line + close at bottom)
 */
function generateAreaPath(
  data: number[],
  width: number,
  height: number,
  padding: number,
  smooth: boolean
): string {
  const linePath = smooth
    ? generateSmoothPath(data, width, height, padding)
    : generateLinePath(data, width, height, padding);

  if (!linePath) return '';

  const chartWidth = width - padding * 2;

  // Close the path at the bottom
  return `${linePath} L ${padding + chartWidth} ${height - padding} L ${padding} ${height - padding} Z`;
}

// ============================================
// COMPONENT
// ============================================

export function SparklineChart({
  data,
  width = '100%',
  height = 60,
  gradientStart = colors.primary.cyan,
  gradientEnd = 'transparent',
  animated = true,
  animationDuration = 2,
  strokeWidth = 2,
  showArea = true,
  areaOpacity = 0.2,
  className = '',
  smooth = true,
  showDots = false,
  dotSize = 4,
  padding = 4,
}: SparklineChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: '-50px' });
  const [containerWidth, setContainerWidth] = useState(300);

  // Measure container width
  useEffect(() => {
    if (containerRef.current) {
      const updateWidth = () => {
        setContainerWidth(containerRef.current?.offsetWidth || 300);
      };
      updateWidth();

      const resizeObserver = new ResizeObserver(updateWidth);
      resizeObserver.observe(containerRef.current);

      return () => resizeObserver.disconnect();
    }
  }, []);

  // Calculate numeric width
  const numericWidth = typeof width === 'number' ? width : containerWidth;
  const numericHeight = height;

  // Generate paths
  const linePath = useMemo(
    () =>
      smooth
        ? generateSmoothPath(data, numericWidth, numericHeight, padding)
        : generateLinePath(data, numericWidth, numericHeight, padding),
    [data, numericWidth, numericHeight, padding, smooth]
  );

  const areaPath = useMemo(
    () => generateAreaPath(data, numericWidth, numericHeight, padding, smooth),
    [data, numericWidth, numericHeight, padding, smooth]
  );

  // Generate dot positions
  const dots = useMemo(() => {
    if (!showDots) return [];

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    const chartWidth = numericWidth - padding * 2;
    const chartHeight = numericHeight - padding * 2;

    return data.map((value, index) => ({
      x: padding + (index / (data.length - 1)) * chartWidth,
      y: padding + chartHeight - ((value - min) / range) * chartHeight,
    }));
  }, [data, numericWidth, numericHeight, padding, showDots]);

  // Animation variants
  const pathVariants = {
    hidden: {
      pathLength: 0,
      opacity: 0,
    },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: {
          duration: animationDuration,
          ease: 'easeInOut',
        },
        opacity: {
          duration: 0.3,
        },
      },
    },
  };

  const areaVariants = {
    hidden: {
      opacity: 0,
    },
    visible: {
      opacity: areaOpacity,
      transition: {
        duration: animationDuration * 0.5,
        delay: animationDuration * 0.3,
      },
    },
  };

  const dotVariants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: animationDuration * 0.5 + i * 0.05,
        type: 'spring',
        stiffness: 300,
        damping: 20,
      },
    }),
  };

  return (
    <div
      ref={containerRef}
      className={`sparkline-chart ${className}`}
      style={{
        width: typeof width === 'number' ? width : '100%',
        height: numericHeight,
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${numericWidth} ${numericHeight}`}
        preserveAspectRatio="none"
        style={{ overflow: 'visible' }}
      >
        <defs>
          {/* Line gradient */}
          <linearGradient
            id={`sparkline-gradient-${numericWidth}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor={gradientStart} stopOpacity={1} />
            <stop offset="100%" stopColor={gradientEnd} stopOpacity={0} />
          </linearGradient>

          {/* Area gradient */}
          <linearGradient
            id={`sparkline-area-gradient-${numericWidth}`}
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop offset="0%" stopColor={gradientStart} stopOpacity={areaOpacity} />
            <stop offset="100%" stopColor={gradientStart} stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Area fill */}
        {showArea && areaPath && (
          <motion.path
            d={areaPath}
            fill={`url(#sparkline-area-gradient-${numericWidth})`}
            variants={animated ? areaVariants : undefined}
            initial={animated ? 'hidden' : false}
            animate={isInView && animated ? 'visible' : false}
            style={{ willChange: 'opacity' }}
          />
        )}

        {/* Line stroke */}
        {linePath && (
          <motion.path
            d={linePath}
            fill="none"
            stroke={`url(#sparkline-gradient-${numericWidth})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            variants={animated ? pathVariants : undefined}
            initial={animated ? 'hidden' : false}
            animate={isInView && animated ? 'visible' : false}
            style={{
              willChange: 'stroke-dashoffset',
              filter: `drop-shadow(0 0 ${strokeWidth}px ${gradientStart})`,
            }}
          />
        )}

        {/* Data point dots */}
        {showDots &&
          dots.map((dot, index) => (
            <motion.circle
              key={index}
              cx={dot.x}
              cy={dot.y}
              r={dotSize / 2}
              fill={gradientStart}
              custom={index}
              variants={animated ? dotVariants : undefined}
              initial={animated ? 'hidden' : false}
              animate={isInView && animated ? 'visible' : false}
              style={{ willChange: 'transform' }}
            />
          ))}
      </svg>
    </div>
  );
}

// ============================================
// MINI SPARKLINE VARIANT
// ============================================

export interface MiniSparklineProps {
  data: number[];
  color?: string;
  height?: number;
  animated?: boolean;
  trend?: 'up' | 'down' | 'neutral';
}

export function MiniSparkline({
  data,
  color = colors.primary.cyan,
  height = 32,
  animated = true,
  trend = 'neutral',
}: MiniSparklineProps) {
  const trendColor =
    trend === 'up'
      ? colors.income.mint
      : trend === 'down'
      ? colors.spending.coral
      : color;

  return (
    <SparklineChart
      data={data}
      height={height}
      gradientStart={trendColor}
      gradientEnd={trendColor}
      animated={animated}
      animationDuration={1.5}
      strokeWidth={2}
      showArea={false}
      showDots={false}
      smooth={true}
      padding={2}
    />
  );
}

// ============================================
// EXPORTS
// ============================================

export default SparklineChart;
