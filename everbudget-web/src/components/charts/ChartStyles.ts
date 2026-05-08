/**
 * ============================================
 * CHART STYLES - AURORA GLASS THEME
 * Shared styling for all chart components
 * ============================================
 */

import { auroraColors, glass } from '@/theme/aurora';

// Chart color palette
export const chartColors = {
  primary: auroraColors.primary.cyan,
  secondary: auroraColors.primary.blue,
  spending: auroraColors.spending.coral,
  spendingRose: auroraColors.spending.rose,
  income: auroraColors.income.mint,
  incomeLime: auroraColors.income.lime,
  chart: [
    auroraColors.primary.cyan,
    auroraColors.income.mint,
    auroraColors.spending.coral,
    auroraColors.chart.purple,
    auroraColors.chart.orange,
    auroraColors.primary.blue,
    auroraColors.income.lime,
    auroraColors.spending.rose,
  ],
};

// Common tooltip styles
export const tooltipStyles = {
  contentStyle: {
    backgroundColor: auroraColors.elevated,
    border: `1px solid ${auroraColors.glass.border}`,
    borderRadius: '12px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
    padding: '12px 16px',
  },
  itemStyle: {
    color: auroraColors.text.primary,
    fontSize: '13px',
  },
  labelStyle: {
    color: auroraColors.text.secondary,
    fontSize: '12px',
    marginBottom: '8px',
  },
};

// Common axis styles
export const axisStyles = {
  stroke: auroraColors.glass.border,
  tick: {
    fill: auroraColors.text.tertiary,
    fontSize: 11,
  },
};

// Common grid styles
export const gridStyles = {
  stroke: auroraColors.glass[200],
  strokeDasharray: '3 3',
};

// Legend styles
export const legendStyles = {
  wrapperStyle: {
    paddingTop: '16px',
  },
  itemStyle: {
    color: auroraColors.text.secondary,
    fontSize: '12px',
  },
};

// Glass card container style for charts
export const chartCardStyle = {
  ...glass.card,
  padding: '24px',
  height: '100%',
};

// Format currency for chart labels
export const formatChartCurrency = (value: number): string => {
  if (Math.abs(value) >= 1000) {
    return `$${(value / 1000).toFixed(1)}k`;
  }
  return `$${value.toFixed(0)}`;
};

// Format percentage
export const formatChartPercentage = (value: number): string => {
  return `${value.toFixed(1)}%`;
};

// Animation config
export const chartAnimationConfig = {
  isAnimationActive: true,
  animationDuration: 1000,
  animationBegin: 0,
};
