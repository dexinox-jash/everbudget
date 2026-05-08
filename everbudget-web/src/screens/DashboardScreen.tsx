/**
 * ============================================
 * DASHBOARD SCREEN - AURORA GLASS EDITION
 * ============================================
 */

import { useEffect, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loadTransactions } from '@/store/slices/transactionSlice';
import { loadCategories } from '@/store/slices/categorySlice';
import { loadBudgets } from '@/store/slices/budgetSlice';
import { generateInsights } from '@/store/slices/aiInsightsSlice';
import { formatCurrency } from '@/utils/format';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, ArrowRight, Wallet, PieChart, TrendingUp, Sparkles } from 'lucide-react';

import { AuroraHeroCard } from '@/components/dashboard/AuroraHeroCard';
import { auroraColors, glass } from '@/theme/aurora';

// Helper to ensure numeric values
const ensureNumber = (value: unknown, defaultValue = 0): number => {
  if (typeof value === 'number' && !isNaN(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
};

// Glass Card Component
function GlassCard({ 
  children, 
  style = {}, 
  hover = true,
  delay = 0,
}: { 
  children: React.ReactNode; 
  style?: React.CSSProperties;
  hover?: boolean;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : undefined}
      style={{
        background: glass.card.background,
        backdropFilter: glass.card.backdropFilter,
        WebkitBackdropFilter: glass.card.backdropFilter,
        border: glass.card.border,
        borderRadius: glass.card.borderRadius,
        boxShadow: glass.card.boxShadow,
        position: 'relative',
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* Inner glow line */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 12,
          right: 12,
          height: 1,
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
          pointerEvents: 'none',
        }}
      />
      {children}
    </motion.div>
  );
}

// Stat Card Component
function StatCard({ 
  title, 
  amount, 
  icon: Icon, 
  color,
  trend,
  delay = 0,
}: { 
  title: string; 
  amount: number; 
  icon: React.ComponentType<{ size?: number; color?: string }>;
  color: string;
  trend?: number;
  delay?: number;
}) {
  return (
    <GlassCard style={{ flex: 1, minWidth: 0 }} delay={delay}>
      <div style={{ padding: 20 }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 12, 
          marginBottom: 16,
        }}>
          <div style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: `${color}20`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Icon size={22} color={color} />
          </div>
          <span style={{ 
            color: auroraColors.text.secondary, 
            fontSize: 14,
            fontWeight: 500,
          }}>
            {title}
          </span>
        </div>
        <div style={{ 
          fontSize: 28, 
          fontWeight: 700, 
          color: color,
          letterSpacing: '-0.02em',
          marginBottom: trend !== undefined ? 8 : 0,
        }}>
          {formatCurrency(amount)}
        </div>
        {trend !== undefined && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 12,
            color: trend >= 0 ? auroraColors.income.mint : auroraColors.spending.coral,
          }}>
            <TrendingUp size={14} />
            {trend > 0 ? '+' : ''}{trend.toFixed(1)}% from last month
          </div>
        )}
      </div>
    </GlassCard>
  );
}

// Quick Action Button
function QuickActionButton({ 
  to, 
  icon: Icon, 
  label, 
  variant = 'primary',
  delay = 0,
}: { 
  to: string; 
  icon: React.ComponentType<{ size?: number }>;
  label: string;
  variant?: 'primary' | 'secondary';
  delay?: number;
}) {
  const isPrimary = variant === 'primary';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      style={{ flex: 1 }}
    >
      <Link
        to={to}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          height: 56,
          background: isPrimary 
            ? `linear-gradient(135deg, ${auroraColors.primary.cyan}, ${auroraColors.primary.blue})`
            : glass.card.background,
          borderRadius: 16,
          textDecoration: 'none',
          color: isPrimary ? auroraColors.void : auroraColors.text.primary,
          fontSize: 15,
          fontWeight: 600,
          border: isPrimary ? 'none' : `1px solid ${auroraColors.glass.border}`,
          backdropFilter: isPrimary ? 'none' : glass.card.backdropFilter,
          boxShadow: isPrimary ? `0 4px 24px ${auroraColors.primary.cyan}40` : glass.card.boxShadow,
        }}
      >
        <Icon size={20} />
        {label}
      </Link>
    </motion.div>
  );
}

// Recent Transaction Item
function TransactionItem({ 
  transaction, 
  index 
}: { 
  transaction: { 
    id: string;
    description: string;
    amount: number;
    type: 'income' | 'expense';
    category?: string;
    categoryColor?: string;
  };
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 0',
        borderBottom: `1px solid ${auroraColors.glass.border}`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          background: transaction.categoryColor 
            ? `${transaction.categoryColor}20`
            : auroraColors.glass[200],
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 18,
        }}>
          {transaction.description[0]}
        </div>
        <div>
          <div style={{
            fontSize: 15,
            fontWeight: 500,
            color: auroraColors.text.primary,
            marginBottom: 2,
          }}>
            {transaction.description}
          </div>
          <div style={{
            fontSize: 12,
            color: auroraColors.text.tertiary,
          }}>
            {transaction.category || 'Uncategorized'}
          </div>
        </div>
      </div>
      <div style={{
        fontSize: 15,
        fontWeight: 600,
        color: transaction.type === 'income' 
          ? auroraColors.income.mint 
          : auroraColors.text.primary,
      }}>
        {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
      </div>
    </motion.div>
  );
}

export default function DashboardScreen() {
  const dispatch = useAppDispatch();

  const { items: transactions, balance, monthlyStats } = useAppSelector(state => state.transactions);
  const { insights } = useAppSelector(state => state.aiInsights);

  useEffect(() => {
    dispatch(loadTransactions());
    dispatch(loadCategories());
    dispatch(loadBudgets());
    dispatch(generateInsights());
  }, [dispatch]);

  const recentTransactions = transactions.slice(0, 5);
  const topInsights = insights.slice(0, 2);
  
  // Calculate trends from monthly stats (comparing current vs previous month)
  const { incomeTrend, expenseTrend, changeAmount, changePercent } = useMemo(() => {
    if (monthlyStats.length < 2) {
      return { incomeTrend: 0, expenseTrend: 0, changeAmount: 0, changePercent: 0 };
    }

    const currentMonth = monthlyStats[monthlyStats.length - 1];
    const previousMonth = monthlyStats[monthlyStats.length - 2];

    // Ensure numeric values
    const currentIncome = ensureNumber(currentMonth?.income);
    const previousIncome = ensureNumber(previousMonth?.income);
    const currentExpense = ensureNumber(currentMonth?.expense);
    const previousExpense = ensureNumber(previousMonth?.expense);
    const currentBalance = ensureNumber(currentMonth?.balance);
    const previousBalance = ensureNumber(previousMonth?.balance);

    // Calculate income trend
    const incomeTrend = previousIncome > 0 
      ? ((currentIncome - previousIncome) / previousIncome) * 100 
      : 0;

    // Calculate expense trend
    const expenseTrend = previousExpense > 0 
      ? ((currentExpense - previousExpense) / previousExpense) * 100 
      : 0;

    // Calculate balance change
    const changeAmount = currentBalance - previousBalance;
    const changePercent = previousBalance !== 0 
      ? ((currentBalance - previousBalance) / Math.abs(previousBalance)) * 100 
      : currentBalance > 0 ? 100 : 0;

    return { incomeTrend, expenseTrend, changeAmount, changePercent };
  }, [monthlyStats]);

  // Ensure balance values are numeric
  const safeBalance = {
    income: ensureNumber(balance.income),
    expense: ensureNumber(balance.expense),
    balance: ensureNumber(balance.balance),
  };

  return (
    <div style={{ 
      minHeight: '100vh',
      background: auroraColors.void,
      padding: '16px',
      paddingBottom: '120px',
    }}>
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
        }}
      >
        <div>
          <p style={{
            fontSize: 14,
            color: auroraColors.text.tertiary,
            margin: '0 0 4px 0',
          }}>
            Welcome back
          </p>
          <h1 style={{ 
            fontSize: 24, 
            fontWeight: 700, 
            color: auroraColors.text.primary,
            margin: 0,
            letterSpacing: '-0.02em',
          }}>
            Dashboard
          </h1>
        </div>
        
        {/* AI Chat Button */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Link
            to="/chat"
            style={{
              width: 48,
              height: 48,
              borderRadius: 16,
              background: `linear-gradient(135deg, ${auroraColors.primary.cyan}, ${auroraColors.primary.blue})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textDecoration: 'none',
              boxShadow: `0 4px 24px ${auroraColors.primary.cyan}40`,
              position: 'relative',
            }}
          >
            <Sparkles size={24} color={auroraColors.void} />
            {/* Pulsing ring */}
            <motion.span
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.5, 0, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
              style={{
                position: 'absolute',
                inset: -4,
                borderRadius: 20,
                border: `2px solid ${auroraColors.primary.cyan}`,
              }}
            />
          </Link>
        </motion.div>
      </motion.div>

      {/* Hero Balance Card */}
      <div style={{ marginBottom: 20 }}>
        <AuroraHeroCard
          balance={safeBalance.balance}
          currency="$"
          changePercent={changePercent}
          changeAmount={changeAmount}
          title="Total Balance"
          subtitle="vs last month"
        />
      </div>

      {/* Quick Stats Row */}
      <div style={{
        display: 'flex',
        gap: 12,
        marginBottom: 20,
      }}>
        <StatCard
          title="Income"
          amount={safeBalance.income}
          icon={Wallet}
          color={auroraColors.income.mint}
          trend={incomeTrend}
          delay={0.1}
        />
        <StatCard
          title="Expenses"
          amount={safeBalance.expense}
          icon={PieChart}
          color={auroraColors.spending.coral}
          trend={expenseTrend}
          delay={0.2}
        />
      </div>

      {/* Quick Actions */}
      <div style={{
        display: 'flex',
        gap: 12,
        marginBottom: 24,
      }}>
        <QuickActionButton
          to="/transactions/add"
          icon={Plus}
          label="Add"
          variant="primary"
          delay={0.3}
        />
        <QuickActionButton
          to="/transactions"
          icon={ArrowRight}
          label="History"
          variant="secondary"
          delay={0.4}
        />
      </div>

      {/* Recent Transactions */}
      <GlassCard style={{ marginBottom: 20 }}>
        <div style={{ padding: 20 }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}>
            <h2 style={{
              fontSize: 18,
              fontWeight: 600,
              color: auroraColors.text.primary,
              margin: 0,
            }}>
              Recent Transactions
            </h2>
            <Link
              to="/transactions"
              style={{
                color: auroraColors.primary.cyan,
                fontSize: 14,
                fontWeight: 500,
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              View all <ArrowRight size={16} />
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: auroraColors.text.tertiary,
            }}>
              <Wallet size={48} style={{ marginBottom: 12, opacity: 0.5 }} />
              <p>No transactions yet</p>
              <Link
                to="/transactions/add"
                style={{
                  color: auroraColors.primary.cyan,
                  textDecoration: 'none',
                  fontWeight: 500,
                }}
              >
                Add your first transaction
              </Link>
            </div>
          ) : (
            recentTransactions.map((t, i) => (
              <TransactionItem
                key={t.id}
                transaction={{
                  id: t.id,
                  description: t.description || 'Transaction',
                  amount: ensureNumber(t.amount),
                  type: t.type,
                  category: t.categoryName,
                  categoryColor: t.categoryColor,
                }}
                index={i}
              />
            ))
          )}
        </div>
      </GlassCard>

      {/* Laura AI Insights */}
      {topInsights.length > 0 && (
        <GlassCard>
          <div style={{ padding: 20 }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 16,
            }}>
              <Sparkles size={20} color={auroraColors.primary.cyan} />
              <h2 style={{
                fontSize: 18,
                fontWeight: 600,
                color: auroraColors.text.primary,
                margin: 0,
              }}>
                Laura AI Insights
              </h2>
            </div>

            {topInsights.map((insight, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                style={{
                  padding: 16,
                  background: auroraColors.glass[100],
                  borderRadius: 12,
                  marginBottom: index < topInsights.length - 1 ? 12 : 0,
                  border: `1px solid ${auroraColors.glass.border}`,
                }}
              >
                <p style={{
                  fontSize: 14,
                  color: auroraColors.text.secondary,
                  margin: 0,
                  lineHeight: 1.5,
                }}>
                  {typeof insight === 'string' ? insight : JSON.stringify(insight)}
                </p>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
