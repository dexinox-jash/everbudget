/**
 * ============================================
 * CASH FLOW CHART
 * Waterfall chart showing: Start → Income → Expenses → End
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
  LabelList,
} from 'recharts';
import { motion } from 'framer-motion';
import { auroraColors } from '@/theme/aurora';
import { formatCurrency } from '@/utils/format';
import { axisStyles, chartAnimationConfig } from './ChartStyles';

interface CashFlowItem {
  name: string;
  value: number;
  type: 'start' | 'income' | 'expense' | 'end';
  cumulative: number;
}

interface CashFlowChartProps {
  startingBalance: number;
  totalIncome: number;
  totalExpenses: number;
  height?: number;
}

export function CashFlowChart({
  startingBalance,
  totalIncome,
  totalExpenses,
  height = 300,
}: CashFlowChartProps) {
  const chartData = useMemo((): CashFlowItem[] => {
    const data: CashFlowItem[] = [
      {
        name: 'Starting',
        value: startingBalance,
        type: 'start',
        cumulative: startingBalance,
      },
      {
        name: 'Income',
        value: totalIncome,
        type: 'income',
        cumulative: startingBalance + totalIncome,
      },
      {
        name: 'Expenses',
        value: -totalExpenses,
        type: 'expense',
        cumulative: startingBalance + totalIncome - totalExpenses,
      },
      {
        name: 'Ending',
        value: startingBalance + totalIncome - totalExpenses,
        type: 'end',
        cumulative: startingBalance + totalIncome - totalExpenses,
      },
    ];
    return data;
  }, [startingBalance, totalIncome, totalExpenses]);

  const endingBalance = startingBalance + totalIncome - totalExpenses;

  const getBarColor = (type: string, value: number) => {
    switch (type) {
      case 'start':
        return auroraColors.primary.blue;
      case 'income':
        return auroraColors.income.mint;
      case 'expense':
        return auroraColors.spending.coral;
      case 'end':
        return value >= 0 ? auroraColors.primary.cyan : auroraColors.spending.rose;
      default:
        return auroraColors.primary.cyan;
    }
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload as CashFlowItem;
      const isPositive = item.value >= 0;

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
          <p style={{ color: auroraColors.text.primary, fontWeight: 600, marginBottom: '4px' }}>
            {item.name}
          </p>
          <p
            style={{
              color: isPositive ? auroraColors.income.mint : auroraColors.spending.coral,
              fontSize: '18px',
              fontWeight: 700,
            }}
          >
            {isPositive ? '+' : ''}
            {formatCurrency(Math.abs(item.value))}
          </p>
          {item.type !== 'start' && item.type !== 'end' && (
            <p style={{ color: auroraColors.text.tertiary, fontSize: '11px', marginTop: '4px' }}>
              Running total: {formatCurrency(item.cumulative)}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  const CustomLabel = (props: any) => {
    const { x, y, width, value, index } = props;
    const item = chartData[index];
    if (!item) return null;

    const isPositive = value >= 0;
    const labelY = value >= 0 ? y - 8 : y + height + 16;

    return (
      <text
        x={x + width / 2}
        y={labelY}
        fill={auroraColors.text.secondary}
        textAnchor="middle"
        fontSize="11"
        fontWeight={500}
      >
        {isPositive && item.type !== 'start' && item.type !== 'end' ? '+' : ''}
        {formatCurrency(value)}
      </text>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      style={{ width: '100%', height }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 30, right: 20, left: 0, bottom: 20 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="name"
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
          <ReferenceLine y={0} stroke={auroraColors.glass.border} />
          <Bar
            dataKey="value"
            radius={[4, 4, 4, 4]}
            {...chartAnimationConfig}
          >
            <LabelList content={<CustomLabel />} />
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={getBarColor(entry.type, entry.value)}
                style={{
                  filter: `drop-shadow(0 2px 8px ${getBarColor(entry.type, entry.value)}30)`,
                }}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Flow indicators */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 16px',
          background: auroraColors.glass[100],
          borderRadius: '12px',
          marginTop: '8px',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: auroraColors.text.tertiary, fontSize: '10px' }}>Start</div>
          <div style={{ color: auroraColors.primary.blue, fontSize: '14px', fontWeight: 600 }}>
            {formatCurrency(startingBalance)}
          </div>
        </div>
        <div style={{ color: auroraColors.text.tertiary }}>→</div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: auroraColors.text.tertiary, fontSize: '10px' }}>+ Income</div>
          <div style={{ color: auroraColors.income.mint, fontSize: '14px', fontWeight: 600 }}>
            +{formatCurrency(totalIncome)}
          </div>
        </div>
        <div style={{ color: auroraColors.text.tertiary }}>→</div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: auroraColors.text.tertiary, fontSize: '10px' }}>- Expenses</div>
          <div style={{ color: auroraColors.spending.coral, fontSize: '14px', fontWeight: 600 }}>
            -{formatCurrency(totalExpenses)}
          </div>
        </div>
        <div style={{ color: auroraColors.text.tertiary }}>→</div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: auroraColors.text.tertiary, fontSize: '10px' }}>End</div>
          <div
            style={{
              color: endingBalance >= 0 ? auroraColors.primary.cyan : auroraColors.spending.rose,
              fontSize: '14px',
              fontWeight: 600,
            }}
          >
            {formatCurrency(endingBalance)}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default CashFlowChart;
