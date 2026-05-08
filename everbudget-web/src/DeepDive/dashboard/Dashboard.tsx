/**
 * ============================================
 * DASHBOARD PAGE COMPONENT
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Main dashboard combining all components:
 * - HeroBalanceCard (centerpiece)
 * - StatCards (income/expense/savings)
 * - SparklineChart (trend visualization)
 * - QuickActionsFAB (floating actions)
 * - BentoGrid layout
 */

import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { HeroBalanceCard } from './HeroBalanceCard';
import { StatCard, IncomeCard, ExpenseCard, SavingsCard } from './StatCard';
import { SparklineChart, MiniSparkline } from './SparklineChart';
import { QuickActionsFAB, DefaultQuickActionsFAB } from './QuickActionsFAB';
import { BentoGrid, BentoCard, BentoHero, BentoStat, BentoChart } from '../layout/BentoGrid';
import { colors, spacing, typography } from '../design-system/tokens';

// ============================================
// TYPES
// ============================================

export interface DashboardData {
  balance: number;
  currency: string;
  income: number;
  expenses: number;
  savings: number;
  changePercent: number;
  sparklineData: number[];
  recentTransactions: Transaction[];
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  icon?: string;
}

export interface DashboardProps {
  /** Dashboard data */
  data?: DashboardData;
  /** Loading state */
  loading?: boolean;
  /** Error state */
  error?: string | null;
  /** Callback when balance visibility toggles */
  onToggleBalanceVisibility?: (isVisible: boolean) => void;
  /** Callback when transaction clicked */
  onTransactionClick?: (transaction: Transaction) => void;
  /** Callback for quick actions */
  onQuickAction?: (action: string) => void;
  /** Additional CSS class */
  className?: string;
}

// ============================================
// SAMPLE DATA
// ============================================

export const sampleDashboardData: DashboardData = {
  balance: 24750.85,
  currency: '$',
  income: 8500.0,
  expenses: 3240.5,
  savings: 5259.5,
  changePercent: 8.4,
  sparklineData: [22000, 22500, 22300, 23100, 23800, 24200, 24750],
  recentTransactions: [
    {
      id: '1',
      title: 'Salary Deposit',
      amount: 8500,
      type: 'income',
      category: 'Income',
      date: '2024-01-15',
    },
    {
      id: '2',
      title: 'Grocery Shopping',
      amount: -156.8,
      type: 'expense',
      category: 'Food',
      date: '2024-01-14',
    },
    {
      id: '3',
      title: 'Electric Bill',
      amount: -124.5,
      type: 'expense',
      category: 'Utilities',
      date: '2024-01-13',
    },
    {
      id: '4',
      title: 'Freelance Payment',
      amount: 1200,
      type: 'income',
      category: 'Freelance',
      date: '2024-01-12',
    },
    {
      id: '5',
      title: 'Restaurant',
      amount: -68.5,
      type: 'expense',
      category: 'Dining',
      date: '2024-01-11',
    },
  ],
};

// ============================================
// LOADING SKELETON
// ============================================

function DashboardSkeleton() {
  return (
    <div style={{ padding: spacing['6'] }}>
      {/* Hero skeleton */}
      <div
        style={{
          width: '100%',
          height: '320px',
          background: colors.glass[200],
          borderRadius: '24px',
          marginBottom: spacing['6'],
          animation: 'pulse 2s ease-in-out infinite',
        }}
      />

      {/* Stats skeleton */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: spacing['4'],
        }}
      >
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              height: '140px',
              background: colors.glass[200],
              borderRadius: '24px',
              animation: 'pulse 2s ease-in-out infinite',
              animationDelay: `${i * 0.1}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================
// TRANSACTION LIST COMPONENT
// ============================================

interface TransactionListProps {
  transactions: Transaction[];
  onTransactionClick?: (transaction: Transaction) => void;
}

function TransactionList({ transactions, onTransactionClick }: TransactionListProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: spacing['3'] }}>
      {transactions.map((transaction, index) => (
        <motion.div
          key={transaction.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.05, duration: 0.3 }}
          onClick={() => onTransactionClick?.(transaction)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: `${spacing['3']} ${spacing['4']}`,
            background: colors.glass[100],
            borderRadius: '16px',
            cursor: onTransactionClick ? 'pointer' : 'default',
            transition: 'all 0.2s ease',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing['3'] }}>
            {/* Icon */}
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background:
                  transaction.type === 'income'
                    ? `${colors.income.mint}20`
                    : `${colors.spending.coral}20`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span style={{ fontSize: '18px' }}>
                {transaction.type === 'income' ? '↓' : '↑'}
              </span>
            </div>

            {/* Info */}
            <div>
              <p
                style={{
                  margin: 0,
                  fontSize: typography.body.size,
                  fontWeight: 500,
                  color: colors.text.primary,
                }}
              >
                {transaction.title}
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: typography.xs.size,
                  color: colors.text.tertiary,
                }}
              >
                {transaction.category} • {new Date(transaction.date).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Amount */}
          <span
            style={{
              fontFamily: "'SF Mono', monospace",
              fontSize: typography.body.size,
              fontWeight: 600,
              color:
                transaction.type === 'income' ? colors.income.mint : colors.spending.coral,
            }}
          >
            {transaction.type === 'income' ? '+' : ''}
            {transaction.amount.toLocaleString('en-US', {
              style: 'currency',
              currency: 'USD',
            })}
          </span>
        </motion.div>
      ))}
    </div>
  );
}

// ============================================
// MAIN DASHBOARD COMPONENT
// ============================================

export function Dashboard({
  data = sampleDashboardData,
  loading = false,
  error = null,
  onToggleBalanceVisibility,
  onTransactionClick,
  onQuickAction,
  className = '',
}: DashboardProps) {
  const [balanceVisible, setBalanceVisible] = useState(true);

  // Handle balance visibility toggle
  const handleToggleVisibility = useCallback(
    (isVisible: boolean) => {
      setBalanceVisible(isVisible);
      onToggleBalanceVisibility?.(isVisible);
    },
    [onToggleBalanceVisibility]
  );

  // Handle quick actions
  const handleQuickAction = useCallback(
    (action: string) => {
      onQuickAction?.(action);
    },
    [onQuickAction]
  );

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div
        style={{
          padding: spacing['6'],
          textAlign: 'center',
          color: colors.spending.coral,
        }}
      >
        <p>{error}</p>
      </div>
    );
  }

  // Generate sparkline data for stat cards
  const incomeSparkline = [7500, 7800, 7600, 8200, 8000, 8400, 8500];
  const expenseSparkline = [2800, 3100, 2900, 3400, 3200, 3100, 3240];
  const savingsSparkline = [4200, 4500, 4400, 4900, 5100, 5000, 5259];

  return (
    <div
      className={`dashboard ${className}`}
      style={{
        minHeight: '100vh',
        padding: spacing['4'],
        paddingBottom: spacing['24'],
      }}
    >
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: spacing['6'],
          padding: `0 ${spacing['2']}`,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: typography.h1.size,
              fontWeight: 600,
              color: colors.text.primary,
              margin: 0,
            }}
          >
            Dashboard
          </h1>
          <p
            style={{
              fontSize: typography.small.size,
              color: colors.text.tertiary,
              margin: `${spacing['1']} 0 0`,
            }}
          >
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        {/* Profile/Settings placeholder */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            background: colors.glass[200],
            border: `1px solid ${colors.glass.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: colors.text.primary,
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </motion.button>
      </motion.header>

      {/* Bento Grid Layout */}
      <BentoGrid gap={24} maxWidth={1440}>
        {/* Hero Balance Card */}
        <BentoHero id="hero-balance">
          <HeroBalanceCard
            balance={data.balance}
            currency={data.currency}
            sparklineData={data.sparklineData}
            changePercent={data.changePercent}
            defaultVisible={balanceVisible}
            onToggleVisibility={handleToggleVisibility}
            title="Total Balance"
            subtitle="Updated just now"
            accountName="Main Account"
          />
        </BentoHero>

        {/* Income Stat Card */}
        <BentoStat id="income-stat">
          <IncomeCard
            title="Monthly Income"
            value={data.income}
            currency={data.currency}
            trend="up"
            trendValue={12.5}
            sparklineData={incomeSparkline}
            subtitle="This month"
            animationDelay={0.1}
          />
        </BentoStat>

        {/* Expense Stat Card */}
        <BentoStat id="expense-stat">
          <ExpenseCard
            title="Monthly Expenses"
            value={data.expenses}
            currency={data.currency}
            trend="down"
            trendValue={5.2}
            sparklineData={expenseSparkline}
            subtitle="This month"
            animationDelay={0.2}
          />
        </BentoStat>

        {/* Savings Stat Card */}
        <BentoStat id="savings-stat">
          <SavingsCard
            title="Total Savings"
            value={data.savings}
            currency={data.currency}
            trend="up"
            trendValue={8.7}
            sparklineData={savingsSparkline}
            subtitle="This month"
            animationDelay={0.3}
          />
        </BentoStat>

        {/* Recent Transactions */}
        <BentoCard id="transactions" type="list" title="Recent Transactions">
          <TransactionList
            transactions={data.recentTransactions}
            onTransactionClick={onTransactionClick}
          />
        </BentoCard>

        {/* Weekly Spending Chart */}
        <BentoChart id="weekly-chart" title="Weekly Overview">
          <div style={{ height: '200px', padding: spacing['2'] }}>
            <SparklineChart
              data={[2800, 3100, 2900, 3400, 3200, 3100, 3240]}
              height={180}
              gradientStart={colors.primary.cyan}
              gradientEnd={colors.primary.blue}
              animated={true}
              showArea={true}
              areaOpacity={0.2}
              smooth={true}
              showDots={true}
            />
          </div>
        </BentoChart>

        {/* Quick Stats */}
        <BentoCard id="quick-stats" type="stat" title="Quick Stats">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: spacing['4'],
            }}
          >
            {[
              { label: 'Budget', value: '85%', color: colors.income.mint },
              { label: 'Goals', value: '3/5', color: colors.primary.cyan },
              { label: 'Bills', value: '2 Due', color: colors.spending.coral },
              { label: 'Invest', value: '+12%', color: colors.chart.purple },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                style={{
                  textAlign: 'center',
                  padding: spacing['3'],
                  background: colors.glass[100],
                  borderRadius: '16px',
                }}
              >
                <p
                  style={{
                    margin: 0,
                    fontSize: typography.h2.size,
                    fontWeight: 600,
                    color: stat.color,
                  }}
                >
                  {stat.value}
                </p>
                <p
                  style={{
                    margin: `${spacing['1']} 0 0`,
                    fontSize: typography.xs.size,
                    color: colors.text.tertiary,
                  }}
                >
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </BentoCard>
      </BentoGrid>

      {/* Quick Actions FAB */}
      <DefaultQuickActionsFAB
        onAddTransaction={() => handleQuickAction('add-transaction')}
        onScanReceipt={() => handleQuickAction('scan-receipt')}
        onSetGoal={() => handleQuickAction('set-goal')}
        onTransfer={() => handleQuickAction('transfer')}
        position="bottom-right"
        offset={{ x: 24, y: 24 }}
      />
    </div>
  );
}

// ============================================
// EXPORTS
// ============================================

export default Dashboard;
