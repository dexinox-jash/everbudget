/**
 * ============================================
 * CATEGORY BREAKDOWN CHART
 * Pie/Donut chart showing spending by category
 * ============================================
 */

import { useState, useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import { motion } from 'framer-motion';
import { auroraColors } from '@/theme/aurora';
import { ChevronLeft } from 'lucide-react';

interface CategoryData {
  id: string;
  name: string;
  amount: number;
  color: string;
  icon?: string;
  subcategories?: CategoryData[];
}

interface CategoryBreakdownChartProps {
  data: CategoryData[];
  height?: number;
  showSubcategories?: boolean;
}

const COLORS = [
  auroraColors.primary.cyan,
  auroraColors.income.mint,
  auroraColors.spending.coral,
  auroraColors.chart.purple,
  auroraColors.chart.orange,
  auroraColors.primary.blue,
  auroraColors.income.lime,
  auroraColors.spending.rose,
];

export function CategoryBreakdownChart({
  data,
  height = 320,
  showSubcategories = true,
}: CategoryBreakdownChartProps) {
  const [drillDownCategory, setDrillDownCategory] = useState<CategoryData | null>(null);
  const [_activeIndex, setActiveIndex] = useState<number | null>(null);

  const chartData = useMemo(() => {
    if (drillDownCategory?.subcategories) {
      return drillDownCategory.subcategories;
    }
    return data.filter(d => d.amount > 0);
  }, [data, drillDownCategory]);

  const total = useMemo(() => {
    return chartData.reduce((sum, item) => sum + item.amount, 0);
  }, [chartData]);



  const onSliceClick = (entry: CategoryData) => {
    if (showSubcategories && entry.subcategories && entry.subcategories.length > 0) {
      setDrillDownCategory(entry);
      setActiveIndex(null);
    }
  };

  const handleBack = () => {
    setDrillDownCategory(null);
    setActiveIndex(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      style={{ width: '100%', height }}
    >
      {/* Drill down header */}
      {drillDownCategory && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '12px',
          }}
        >
          <button
            onClick={handleBack}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 12px',
              background: auroraColors.glass[200],
              border: 'none',
              borderRadius: '8px',
              color: auroraColors.text.primary,
              fontSize: '12px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <ChevronLeft size={14} />
            Back
          </button>
          <span style={{ color: auroraColors.text.secondary, fontSize: '14px' }}>
            {drillDownCategory.icon} {drillDownCategory.name}
          </span>
        </div>
      )}

      <ResponsiveContainer width="100%" height={drillDownCategory ? height - 50 : height}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={2}
            dataKey="amount"
            nameKey="name"
            onClick={(_, index) => onSliceClick(chartData[index])}
            style={{ cursor: showSubcategories ? 'pointer' : 'default' }}
            isAnimationActive={true}
            animationDuration={800}
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.color || COLORS[index % COLORS.length]}
                stroke={auroraColors.surface}
                strokeWidth={2}
              />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
          gap: '8px',
          marginTop: '16px',
        }}
      >
        {chartData.slice(0, 6).map((item, index) => (
          <div
            key={item.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 10px',
              background: auroraColors.glass[100],
              borderRadius: '8px',
              cursor: item.subcategories ? 'pointer' : 'default',
            }}
            onClick={() => onSliceClick(item)}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: item.color || COLORS[index % COLORS.length],
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  color: auroraColors.text.primary,
                  fontSize: '11px',
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {item.icon} {item.name}
              </div>
              <div
                style={{
                  color: auroraColors.text.tertiary,
                  fontSize: '10px',
                }}
              >
                {((item.amount / total) * 100).toFixed(0)}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export default CategoryBreakdownChart;
