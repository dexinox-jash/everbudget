/**
 * ============================================
 * TOP MERCHANTS/TAGS CHART
 * Horizontal bar chart showing top spending locations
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
  Cell,
} from 'recharts';
import { motion } from 'framer-motion';
import { auroraColors } from '@/theme/aurora';
import { formatCurrency } from '@/utils/format';
import { axisStyles, chartAnimationConfig } from './ChartStyles';

interface MerchantData {
  name: string;
  amount: number;
  count: number;
  category?: string;
  categoryColor?: string;
}

interface TopMerchantsChartProps {
  data: MerchantData[];
  height?: number;
  maxItems?: number;
}

export function TopMerchantsChart({
  data,
  height = 320,
  maxItems = 8,
}: TopMerchantsChartProps) {
  const chartData = useMemo(() => {
    return data
      .sort((a, b) => b.amount - a.amount)
      .slice(0, maxItems)
      .map(item => ({
        ...item,
        // Truncate long names
        displayName: item.name.length > 15 ? item.name.slice(0, 15) + '...' : item.name,
      }));
  }, [data, maxItems]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload as MerchantData;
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
          <p style={{ color: auroraColors.text.primary, fontWeight: 600, marginBottom: '4px' }}>
            {item.name}
          </p>
          {item.category && (
            <p style={{ color: auroraColors.text.tertiary, fontSize: '11px', marginBottom: '8px' }}>
              {item.category}
            </p>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: auroraColors.text.secondary, fontSize: '12px' }}>Total:</span>
              <span style={{ color: auroraColors.text.primary, fontWeight: 500 }}>
                {formatCurrency(item.amount)}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: auroraColors.text.secondary, fontSize: '12px' }}>Visits:</span>
              <span style={{ color: auroraColors.text.primary }}>{item.count}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: auroraColors.text.secondary, fontSize: '12px' }}>Avg/Visit:</span>
              <span style={{ color: auroraColors.text.primary }}>
                {formatCurrency(item.amount / item.count)}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const getBarColor = (index: number, categoryColor?: string) => {
    if (categoryColor) return categoryColor;
    
    const colors = [
      auroraColors.primary.cyan,
      auroraColors.income.mint,
      auroraColors.spending.coral,
      auroraColors.chart.purple,
      auroraColors.chart.orange,
      auroraColors.primary.blue,
      auroraColors.income.lime,
      auroraColors.spending.rose,
    ];
    return colors[index % colors.length];
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.25 }}
      style={{ width: '100%', height }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 10, right: 30, left: 100, bottom: 10 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            horizontal={false}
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
            dataKey="displayName"
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisStyles.tick.fill, fontSize: 11 }}
            width={95}
            interval={0}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: auroraColors.glass[100] }} />
          <Bar
            dataKey="amount"
            name="Spending"
            radius={[0, 4, 4, 0]}
            {...chartAnimationConfig}
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={getBarColor(index, entry.categoryColor)}
                style={{
                  filter: `drop-shadow(0 2px 4px ${getBarColor(index, entry.categoryColor)}30)`,
                }}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Summary */}
      {chartData.length > 0 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '24px',
            marginTop: '12px',
            padding: '10px',
            background: auroraColors.glass[100],
            borderRadius: '10px',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: auroraColors.text.tertiary, fontSize: '10px' }}>Top Merchant</div>
            <div style={{ color: auroraColors.text.primary, fontSize: '13px', fontWeight: 500 }}>
              {chartData[0]?.name}
            </div>
          </div>
          <div style={{ width: '1px', background: auroraColors.glass.border }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: auroraColors.text.tertiary, fontSize: '10px' }}>Top Amount</div>
            <div style={{ color: auroraColors.spending.coral, fontSize: '13px', fontWeight: 500 }}>
              {formatCurrency(chartData[0]?.amount || 0)}
            </div>
          </div>
          <div style={{ width: '1px', background: auroraColors.glass.border }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: auroraColors.text.tertiary, fontSize: '10px' }}>Avg/Visit</div>
            <div style={{ color: auroraColors.primary.cyan, fontSize: '13px', fontWeight: 500 }}>
              {formatCurrency(chartData[0]?.amount / (chartData[0]?.count || 1))}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default TopMerchantsChart;
