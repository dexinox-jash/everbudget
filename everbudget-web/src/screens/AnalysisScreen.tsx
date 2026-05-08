/**
 * ============================================
 * ANALYSIS SCREEN - AURORA GLASS EDITION
 * Comprehensive financial analysis dashboard
 * ============================================
 */

import { useState, useEffect, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loadTransactions } from '@/store/slices/transactionSlice';
import { motion } from 'framer-motion';
import { auroraColors, glass } from '@/theme/aurora';
import { formatCurrency } from '@/utils/format';
import {
  BarChart3,
  TrendingUp,
  PieChart,
  Wallet,
  Calendar,
  Target,
  Store,
} from 'lucide-react';

// Chart components
import {
  SpendingOverTimeChart,
  CategoryBreakdownChart,
  BudgetVsActualChart,
  IncomeVsExpensesChart,
  CashFlowChart,
  TopMerchantsChart,
  type DateRange,
} from '@/components/charts';

// Types for chart data
interface SpendingTimePoint {
  date: string;
  income: number;
  expense: number;
  label: string;
}

interface CategoryData {
  id: string;
  name: string;
  amount: number;
  color: string;
  icon?: string;
}

interface BudgetComparison {
  categoryId: string;
  categoryName: string;
  budget: number;
  actual: number;
  color?: string;
}

interface MerchantInfo {
  id: string;
  name: string;
  amount: number;
  count: number;
}

// Glass Card Component
function GlassCard({ 
  children, 
  style = {},
  delay = 0,
}: { 
  children: React.ReactNode; 
  style?: React.CSSProperties;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      style={{
        background: glass.card.background,
        backdropFilter: glass.card.backdropFilter,
        WebkitBackdropFilter: glass.card.backdropFilter,
        border: glass.card.border,
        borderRadius: glass.card.borderRadius,
        boxShadow: glass.card.boxShadow,
        ...style,
      }}
    >
      {children}
    </motion.div>
  );
}

// Stat Card Component
function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  color,
  delay = 0,
}: { 
  title: string; 
  value: string | number; 
  icon: React.ComponentType<{ size?: number; color?: string }>;
  color: string;
  delay?: number;
}) {
  return (
    <GlassCard delay={delay}>
      <div style={{ padding: '16px 12px' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 8, 
          marginBottom: 8,
        }}>
          <div style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: `${color}20`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Icon size={16} color={color} />
          </div>
          <span style={{ 
            color: auroraColors.text.secondary, 
            fontSize: 11,
            fontWeight: 500,
          }}>
            {title}
          </span>
        </div>
        <div style={{ 
          fontSize: 'clamp(16px, 4vw, 20px)', 
          fontWeight: 700, 
          color: auroraColors.text.primary,
          letterSpacing: '-0.02em',
          wordBreak: 'break-word',
        }}>
          {value}
        </div>
      </div>
    </GlassCard>
  );
}

// Custom hook for responsive design
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  return isMobile;
}

export default function AnalysisScreen() {
  const dispatch = useAppDispatch();
  const { items: transactions, monthlyStats } = useAppSelector(state => state.transactions);
  const { items: budgets } = useAppSelector(state => state.budgets);
  const { items: categories } = useAppSelector(state => state.categories);
  const isMobile = useIsMobile();
  
  const [dateRange, setDateRange] = useState<DateRange>('30d');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await dispatch(loadTransactions());
      setIsLoading(false);
    };
    loadData();
  }, [dispatch]);

  // Calculate stats based on transactions
  const stats = useMemo(() => {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const savingsRate = totalIncome > 0 
      ? ((totalIncome - totalExpense) / totalIncome) * 100 
      : 0;
    
    return {
      totalIncome,
      totalExpense,
      netSavings: totalIncome - totalExpense,
      savingsRate,
      transactionCount: transactions.length,
    };
  }, [transactions]);

  // Prepare spending over time data
  const spendingTimeData: SpendingTimePoint[] = useMemo(() => {
    return monthlyStats.map(stat => ({
      date: stat.month,
      income: stat.income,
      expense: stat.expense,
      label: stat.month,
    })).slice(-6);
  }, [monthlyStats]);

  // Prepare monthly data for IncomeVsExpensesChart
  const monthlyData = useMemo(() => {
    return monthlyStats.map(stat => ({
      month: stat.month,
      income: stat.income,
      expenses: stat.expense,
      savings: stat.income - stat.expense,
    })).slice(-6);
  }, [monthlyStats]);

  // Prepare category data
  const categoryData: CategoryData[] = useMemo(() => {
    const categoryMap = new Map<string, { amount: number; category: typeof categories[0] | null }>();
    
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const catId = t.categoryId || 'uncategorized';
        const existing = categoryMap.get(catId);
        const category = categories.find(c => c.id === catId) || null;
        
        if (existing) {
          existing.amount += t.amount;
        } else {
          categoryMap.set(catId, { amount: t.amount, category });
        }
      });
    
    return Array.from(categoryMap.entries())
      .map(([id, { amount, category }]) => ({
        id,
        name: category?.name || 'Uncategorized',
        amount,
        color: category?.color || auroraColors.text.tertiary,
        icon: category?.icon,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, isMobile ? 4 : 6);
  }, [transactions, categories, isMobile]);

  // Prepare budget vs actual data
  const budgetComparisonData: BudgetComparison[] = useMemo(() => {
    return budgets.map(budget => {
      const category = categories.find(c => c.id === budget.categoryId);
      const actualSpent = transactions
        .filter(t => t.type === 'expense' && t.categoryId === budget.categoryId)
        .reduce((sum, t) => sum + t.amount, 0);
      
      return {
        categoryId: budget.categoryId || 'overall',
        categoryName: category?.name || 'Overall Budget',
        budget: budget.amount,
        actual: actualSpent,
        color: category?.color,
      };
    });
  }, [budgets, categories, transactions]);

  // Prepare merchant data
  const merchantData: MerchantInfo[] = useMemo(() => {
    const merchantMap = new Map<string, { amount: number; count: number }>();
    
    transactions
      .filter(t => t.type === 'expense' && t.description)
      .forEach(t => {
        const name = t.description!;
        const existing = merchantMap.get(name);
        
        if (existing) {
          existing.amount += t.amount;
          existing.count += 1;
        } else {
          merchantMap.set(name, { amount: t.amount, count: 1 });
        }
      });
    
    return Array.from(merchantMap.entries())
      .map(([name, { amount, count }]) => ({
        id: name,
        name,
        amount,
        count,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, isMobile ? 3 : 5);
  }, [transactions, isMobile]);

  if (isLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: auroraColors.void,
        padding: '24px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 48,
            height: 48,
            border: `3px solid ${auroraColors.glass[200]}`,
            borderTop: `3px solid ${auroraColors.primary.cyan}`,
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px',
          }} />
          <p style={{ color: auroraColors.text.secondary }}>Loading analysis...</p>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh',
      background: auroraColors.void,
      padding: isMobile ? '16px 12px 100px' : '24px 16px 120px',
    }}>
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          justifyContent: 'space-between',
          alignItems: isMobile ? 'stretch' : 'flex-start',
          marginBottom: 20,
          gap: 12,
        }}
      >
        <div>
          <p style={{
            fontSize: 12,
            color: auroraColors.text.tertiary,
            margin: '0 0 4px 0',
          }}>
            Financial Overview
          </p>
          <h1 style={{ 
            fontSize: isMobile ? 22 : 28, 
            fontWeight: 700, 
            color: auroraColors.text.primary,
            margin: 0,
            letterSpacing: '-0.02em',
          }}>
            Analysis
          </h1>
        </div>
        
        {/* Date Range Selector */}
        <div style={{
          display: 'flex',
          gap: 4,
          background: auroraColors.elevated,
          padding: 4,
          borderRadius: 10,
          border: `1px solid ${auroraColors.glass.border}`,
          overflowX: 'auto',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}>
          {(['7d', '30d', '90d', '1y'] as DateRange[]).map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              style={{
                padding: isMobile ? '6px 12px' : '8px 16px',
                borderRadius: 6,
                border: 'none',
                background: dateRange === range ? auroraColors.primary.cyan : 'transparent',
                color: dateRange === range ? auroraColors.void : auroraColors.text.secondary,
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              {range === '7d' ? '7D' : 
               range === '30d' ? '30D' : 
               range === '90d' ? '3M' : '1Y'}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Stats Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: isMobile ? 8 : 12,
        marginBottom: isMobile ? 16 : 24,
      }}>
        <StatCard
          title="Net Savings"
          value={formatCurrency(stats.netSavings)}
          icon={Wallet}
          color={auroraColors.primary.cyan}
          delay={0.1}
        />
        <StatCard
          title="Total Income"
          value={formatCurrency(stats.totalIncome)}
          icon={TrendingUp}
          color={auroraColors.income.mint}
          delay={0.2}
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(stats.totalExpense)}
          icon={BarChart3}
          color={auroraColors.spending.coral}
          delay={0.3}
        />
        <StatCard
          title="Savings Rate"
          value={`${stats.savingsRate.toFixed(1)}%`}
          icon={Target}
          color={auroraColors.primary.blue}
          delay={0.4}
        />
      </div>

      {/* Charts Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: isMobile ? 12 : 16,
      }}>
        {/* Spending Over Time */}
        <GlassCard delay={0.5}>
          <div style={{ padding: isMobile ? 16 : 20 }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 12,
            }}>
              <Calendar size={isMobile ? 18 : 20} color={auroraColors.primary.cyan} />
              <h2 style={{
                fontSize: isMobile ? 14 : 16,
                fontWeight: 600,
                color: auroraColors.text.primary,
                margin: 0,
              }}>
                Spending Over Time
              </h2>
            </div>
            <div style={{ 
              width: '100%', 
              overflowX: 'auto',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
            }}>
              <SpendingOverTimeChart 
                data={spendingTimeData}
                height={isMobile ? 200 : 280}
              />
            </div>
          </div>
        </GlassCard>

        {/* Two Column Layout for smaller charts */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
          gap: isMobile ? 12 : 16,
        }}>
          {/* Category Breakdown */}
          <GlassCard delay={0.6}>
            <div style={{ padding: isMobile ? 16 : 20 }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 12,
              }}>
                <PieChart size={isMobile ? 18 : 20} color={auroraColors.primary.cyan} />
                <h2 style={{
                  fontSize: isMobile ? 14 : 16,
                  fontWeight: 600,
                  color: auroraColors.text.primary,
                  margin: 0,
                }}>
                  By Category
                </h2>
              </div>
              <CategoryBreakdownChart 
                data={categoryData}
                height={isMobile ? 200 : 250}
              />
            </div>
          </GlassCard>

          {/* Budget vs Actual */}
          {budgetComparisonData.length > 0 && (
            <GlassCard delay={0.7}>
              <div style={{ padding: isMobile ? 16 : 20 }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 12,
                }}>
                  <Target size={isMobile ? 18 : 20} color={auroraColors.primary.cyan} />
                  <h2 style={{
                    fontSize: isMobile ? 14 : 16,
                    fontWeight: 600,
                    color: auroraColors.text.primary,
                    margin: 0,
                  }}>
                    Budget vs Actual
                  </h2>
                </div>
                <BudgetVsActualChart 
                  data={budgetComparisonData}
                  height={isMobile ? 200 : 250}
                />
              </div>
            </GlassCard>
          )}

          {/* Income vs Expenses */}
          <GlassCard delay={0.8}>
            <div style={{ padding: isMobile ? 16 : 20 }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 12,
              }}>
                <TrendingUp size={isMobile ? 18 : 20} color={auroraColors.primary.cyan} />
                <h2 style={{
                  fontSize: isMobile ? 14 : 16,
                  fontWeight: 600,
                  color: auroraColors.text.primary,
                  margin: 0,
                }}>
                  Income vs Expenses
                </h2>
              </div>
              <IncomeVsExpensesChart 
                data={monthlyData}
                height={isMobile ? 200 : 250}
              />
            </div>
          </GlassCard>

          {/* Cash Flow */}
          <GlassCard delay={0.9}>
            <div style={{ padding: isMobile ? 16 : 20 }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 12,
              }}>
                <BarChart3 size={isMobile ? 18 : 20} color={auroraColors.primary.cyan} />
                <h2 style={{
                  fontSize: isMobile ? 14 : 16,
                  fontWeight: 600,
                  color: auroraColors.text.primary,
                  margin: 0,
                }}>
                  Cash Flow
                </h2>
              </div>
              <CashFlowChart 
                startingBalance={stats.netSavings > 0 ? stats.netSavings * 0.3 : 0}
                totalIncome={stats.totalIncome}
                totalExpenses={stats.totalExpense}
                height={isMobile ? 200 : 250}
              />
            </div>
          </GlassCard>

          {/* Top Merchants */}
          {merchantData.length > 0 && (
            <GlassCard delay={1.0} style={{ gridColumn: isMobile ? '1' : '1 / -1' }}>
              <div style={{ padding: isMobile ? 16 : 20 }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 12,
                }}>
                  <Store size={isMobile ? 18 : 20} color={auroraColors.primary.cyan} />
                  <h2 style={{
                    fontSize: isMobile ? 14 : 16,
                    fontWeight: 600,
                    color: auroraColors.text.primary,
                    margin: 0,
                  }}>
                    Top Merchants
                  </h2>
                </div>
                <TopMerchantsChart 
                  data={merchantData}
                  height={isMobile ? 180 : 250}
                />
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
