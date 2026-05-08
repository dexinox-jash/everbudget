/**
 * ============================================
 * SPENDING OVER TIME CHART
 * Line/Area chart showing spending trends
 * ============================================
 */

import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { motion } from 'framer-motion';
import { auroraColors } from '@/theme/aurora';
import {
  axisStyles,
  chartAnimationConfig,
  formatChartCurrency,
} from './ChartStyles';

interface SpendingDataPoint {
  date: string;
  income: number;
  expense: number;
  label: string;
}

interface SpendingOverTimeChartProps {
  data: SpendingDataPoint[];
  showComparison?: boolean;
  height?: number;
}

export function SpendingOverTimeChart({
  data,
  showComparison = true,
  height = 320,
}: SpendingOverTimeChartProps) {
  const stats = useMemo(() => {
    if (data.length === 0) return { avgIncome: 0, avgExpense: 0 };
    const totalIncome = data.reduce((sum, d) => sum + d.income, 0);
    const totalExpense = data.reduce((sum, d) => sum + d.expense, 0);
    return {
      avgIncome: totalIncome / data.length,
      avgExpense: totalExpense / data.length,
    };
  }, [data]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            backgroundColor: auroraColors.elevated,
            border: `1px solid ${auroraColors.glass.border}`,
            borderRadius: '12px',
            padding: '12px 16px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
          }}
        >
          <p style={{ color: auroraColors.text.secondary, fontSize: '12px', marginBottom: '8px' }}>
            {label}
          </p>
          {payload.map((entry: any, index: number) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: entry.color,
                }}
              />
              <span style={{ color: auroraColors.text.primary, fontSize: '13px' }}>
                {entry.name}: {formatChartCurrency(entry.value)}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{ width: '100%', height }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={auroraColors.income.mint} stopOpacity={0.3} />
              <stop offset="95%" stopColor={auroraColors.income.mint} stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={auroraColors.spending.coral} stopOpacity={0.3} />
              <stop offset="95%" stopColor={auroraColors.spending.coral} stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={auroraColors.glass[200]} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisStyles.tick.fill, fontSize: axisStyles.tick.fontSize }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisStyles.tick.fill, fontSize: axisStyles.tick.fontSize }}
            tickFormatter={formatChartCurrency}
            dx={-10}
          />
          <Tooltip content={<CustomTooltip />} />
          {showComparison && (
            <>
              <ReferenceLine
                y={stats.avgIncome}
                stroke={auroraColors.income.mint}
                strokeDasharray="4 4"
                strokeOpacity={0.5}
              />
              <ReferenceLine
                y={stats.avgExpense}
                stroke={auroraColors.spending.coral}
                strokeDasharray="4 4"
                strokeOpacity={0.5}
              />
            </>
          )}
          <Area
            type="monotone"
            dataKey="income"
            name="Income"
            stroke={auroraColors.income.mint}
            strokeWidth={2}
            fill="url(#incomeGradient)"
            {...chartAnimationConfig}
          />
          <Area
            type="monotone"
            dataKey="expense"
            name="Expenses"
            stroke={auroraColors.spending.coral}
            strokeWidth={2}
            fill="url(#expenseGradient)"
            {...chartAnimationConfig}
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

export default SpendingOverTimeChart;
