/**
 * ============================================
 * BUDGET VS ACTUAL CHART
 * Bar chart comparing budget vs actual spending
 * ============================================
 */

import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts';
import { motion } from 'framer-motion';
import { auroraColors } from '@/theme/aurora';
import { formatCurrency } from '@/utils/format';
import { axisStyles, chartAnimationConfig } from './ChartStyles';

interface BudgetVsActualData {
  categoryId: string;
  categoryName: string;
  budget: number;
  actual: number;
  color?: string;
}

interface BudgetVsActualChartProps {
  data: BudgetVsActualData[];
  height?: number;
}

export function BudgetVsActualChart({
  data,
  height = 320,
}: BudgetVsActualChartProps) {
  const chartData = useMemo(() => {
    return data
      .map(item => ({
        ...item,
        variance: item.actual - item.budget,
        variancePercent: item.budget > 0 ? ((item.actual - item.budget) / item.budget) * 100 : 0,
        isOverBudget: item.actual > item.budget,
      }))
      .sort((a, b) => b.actual - a.actual)
      .slice(0, 8); // Show top 8 categories
  }, [data]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const item = chartData.find(d => d.categoryName === label);
      if (!item) return null;

      const variance = item.actual - item.budget;
      const isOver = variance > 0;

      return (
        <div
          style={{
            backgroundColor: auroraColors.elevated,
            border: `1px solid ${auroraColors.glass.border}`,
            borderRadius: '12px',
            padding: '12px 16px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
            minWidth: '180px',
          }}
        >
          <p style={{ color: auroraColors.text.primary, fontWeight: 600, marginBottom: '8px' }}>
            {label}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: auroraColors.text.secondary, fontSize: '12px' }}>Budget:</span>
              <span style={{ color: auroraColors.text.primary, fontSize: '13px' }}>
                {formatCurrency(item.budget)}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: auroraColors.text.secondary, fontSize: '12px' }}>Actual:</span>
              <span style={{ color: auroraColors.text.primary, fontSize: '13px' }}>
                {formatCurrency(item.actual)}
              </span>
            </div>
            <div
              style={{
                height: '1px',
                background: auroraColors.glass.border,
                margin: '4px 0',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: auroraColors.text.secondary, fontSize: '12px' }}>Variance:</span>
              <span
                style={{
                  color: isOver ? auroraColors.spending.coral : auroraColors.income.mint,
                  fontSize: '13px',
                  fontWeight: 500,
                }}
              >
                {isOver ? '+' : ''}
                {formatCurrency(variance)}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      style={{ width: '100%', height }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 10, right: 30, left: 80, bottom: 10 }}
          barGap={4}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            horizontal={true}
            vertical={false}
          />
          <XAxis
            type="number"
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisStyles.tick.fill, fontSize: axisStyles.tick.fontSize }}
            tickFormatter={(value) => `$${value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}`}
          />
          <YAxis
            type="category"
            dataKey="categoryName"
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisStyles.tick.fill, fontSize: 10 }}
            width={75}
            interval={0}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: auroraColors.glass[100] }} />
          <ReferenceLine x={0} stroke={auroraColors.glass.border} />
          <Bar
            dataKey="budget"
            name="Budget"
            fill={`${auroraColors.primary.cyan}30`}
            stroke={auroraColors.primary.cyan}
            strokeWidth={1}
            radius={[0, 4, 4, 0]}
            {...chartAnimationConfig}
          />
          <Bar
            dataKey="actual"
            name="Actual"
            radius={[0, 4, 4, 0]}
            {...chartAnimationConfig}
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={
                  entry.isOverBudget
                    ? auroraColors.spending.coral
                    : auroraColors.income.mint
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '24px',
          marginTop: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div
            style={{
              width: 12,
              height: 12,
              background: `${auroraColors.primary.cyan}30`,
              border: `1px solid ${auroraColors.primary.cyan}`,
              borderRadius: '2px',
            }}
          />
          <span style={{ color: auroraColors.text.secondary, fontSize: '12px' }}>Budget</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div
            style={{
              width: 12,
              height: 12,
              background: auroraColors.income.mint,
              borderRadius: '2px',
            }}
          />
          <span style={{ color: auroraColors.text.secondary, fontSize: '12px' }}>Under Budget</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div
            style={{
              width: 12,
              height: 12,
              background: auroraColors.spending.coral,
              borderRadius: '2px',
            }}
          />
          <span style={{ color: auroraColors.text.secondary, fontSize: '12px' }}>Over Budget</span>
        </div>
      </div>
    </motion.div>
  );
}

export default BudgetVsActualChart;
