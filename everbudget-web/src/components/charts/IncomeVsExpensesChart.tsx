/**
 * ============================================
 * INCOME VS EXPENSES CHART
 * Stacked bar chart with net savings visualization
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
} from 'recharts';
import { motion } from 'framer-motion';
import { auroraColors } from '@/theme/aurora';
import { formatCurrency } from '@/utils/format';
import { axisStyles, chartAnimationConfig } from './ChartStyles';

interface MonthlyData {
  month: string;
  income: number;
  expenses: number;
  savings: number;
}

interface IncomeVsExpensesChartProps {
  data: MonthlyData[];
  height?: number;
}

export function IncomeVsExpensesChart({
  data,
  height = 320,
}: IncomeVsExpensesChartProps) {
  const chartData = useMemo(() => {
    return data.map(item => ({
      ...item,
      savingsRate: item.income > 0 ? (item.savings / item.income) * 100 : 0,
    }));
  }, [data]);

  const avgSavingsRate = useMemo(() => {
    if (chartData.length === 0) return 0;
    const totalIncome = chartData.reduce((sum, d) => sum + d.income, 0);
    const totalSavings = chartData.reduce((sum, d) => sum + d.savings, 0);
    return totalIncome > 0 ? (totalSavings / totalIncome) * 100 : 0;
  }, [chartData]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const item = chartData.find(d => d.month === label);
      if (!item) return null;

      return (
        <div
          style={{
            backgroundColor: auroraColors.elevated,
            border: `1px solid ${auroraColors.glass.border}`,
            borderRadius: '12px',
            padding: '12px 16px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
            minWidth: '160px',
          }}
        >
          <p style={{ color: auroraColors.text.secondary, fontSize: '12px', marginBottom: '8px' }}>
            {label}
          </p>
          {payload.map((entry: any, index: number) => (
            <div
              key={index}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '4px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '2px',
                    backgroundColor: entry.color,
                  }}
                />
                <span style={{ color: auroraColors.text.secondary, fontSize: '12px' }}>
                  {entry.name}
                </span>
              </div>
              <span style={{ color: auroraColors.text.primary, fontSize: '13px' }}>
                {formatCurrency(entry.value)}
              </span>
            </div>
          ))}
          <div
            style={{
              height: '1px',
              background: auroraColors.glass.border,
              margin: '8px 0',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: auroraColors.text.secondary, fontSize: '12px' }}>Savings Rate:</span>
            <span
              style={{
                color: item.savings >= 0 ? auroraColors.income.mint : auroraColors.spending.coral,
                fontSize: '13px',
                fontWeight: 500,
              }}
            >
              {item.savingsRate.toFixed(1)}%
            </span>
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
      transition={{ duration: 0.5, delay: 0.15 }}
      style={{ width: '100%', height }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 20, left: 0, bottom: 0 }}
          barGap={8}
        >
          <defs>
            <linearGradient id="incomeBarGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={auroraColors.income.mint} />
              <stop offset="100%" stopColor={auroraColors.income.lime} />
            </linearGradient>
            <linearGradient id="expenseBarGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={auroraColors.spending.coral} />
              <stop offset="100%" stopColor={auroraColors.spending.rose} />
            </linearGradient>
            <linearGradient id="savingsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={auroraColors.primary.cyan} />
              <stop offset="100%" stopColor={auroraColors.primary.blue} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisStyles.tick.fill, fontSize: axisStyles.tick.fontSize }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisStyles.tick.fill, fontSize: axisStyles.tick.fontSize }}
            tickFormatter={(value) => `$${value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}`}
            dx={-10}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: auroraColors.glass[100] }} />
          <ReferenceLine
            y={0}
            stroke={auroraColors.glass.border}
          />
          <Bar
            dataKey="income"
            name="Income"
            fill="url(#incomeBarGradient)"
            radius={[4, 4, 0, 0]}
            {...chartAnimationConfig}
          />
          <Bar
            dataKey="expenses"
            name="Expenses"
            fill="url(#expenseBarGradient)"
            radius={[4, 4, 0, 0]}
            {...chartAnimationConfig}
          />
        </BarChart>
      </ResponsiveContainer>

      {/* Summary stats */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '32px',
          marginTop: '16px',
          padding: '12px',
          background: auroraColors.glass[100],
          borderRadius: '12px',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: auroraColors.text.tertiary, fontSize: '11px', marginBottom: '2px' }}>
            Avg Savings Rate
          </div>
          <div
            style={{
              color: avgSavingsRate >= 20 ? auroraColors.income.mint : avgSavingsRate >= 10 ? auroraColors.primary.cyan : auroraColors.spending.coral,
              fontSize: '16px',
              fontWeight: 600,
            }}
          >
            {avgSavingsRate.toFixed(1)}%
          </div>
        </div>
        <div style={{ width: '1px', background: auroraColors.glass.border }} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: auroraColors.text.tertiary, fontSize: '11px', marginBottom: '2px' }}>
            Total Savings
          </div>
          <div style={{ color: auroraColors.primary.cyan, fontSize: '16px', fontWeight: 600 }}>
            {formatCurrency(chartData.reduce((sum, d) => sum + d.savings, 0))}
          </div>
        </div>
        <div style={{ width: '1px', background: auroraColors.glass.border }} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: auroraColors.text.tertiary, fontSize: '11px', marginBottom: '2px' }}>
            Positive Months
          </div>
          <div style={{ color: auroraColors.income.mint, fontSize: '16px', fontWeight: 600 }}>
            {chartData.filter(d => d.savings > 0).length}/{chartData.length}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default IncomeVsExpensesChart;
