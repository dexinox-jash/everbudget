import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loadTransactions } from '@/store/slices/transactionSlice';
import { loadCategories } from '@/store/slices/categorySlice';
import { loadBudgets } from '@/store/slices/budgetSlice';
import { generateInsights } from '@/store/slices/aiInsightsSlice';
import { useTheme } from '@/theme';
import { formatCurrency } from '@/utils/format';
import { financeEmojis, aiEmojis, actionEmojis, statusEmojis } from '@/constants/emojis';
import { Link } from 'react-router-dom';

export default function DashboardScreen() {
  const dispatch = useAppDispatch();
  const { theme } = useTheme();
  
  const { items: transactions, balance } = useAppSelector(state => state.transactions);
  // const { expenseCategories } = useAppSelector(state => state.categories);
  const { items: budgets, alerts } = useAppSelector(state => state.budgets);
  const { insights } = useAppSelector(state => state.aiInsights);

  useEffect(() => {
    dispatch(loadTransactions());
    dispatch(loadCategories());
    dispatch(loadBudgets());
    dispatch(generateInsights());
  }, [dispatch]);

  const recentTransactions = transactions.slice(0, 5);
  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  
  // Get top 3 insights
  const topInsights = insights.slice(0, 3);

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ 
        fontSize: '28px', 
        fontWeight: 600, 
        color: theme.colors.text,
        marginBottom: '24px'
      }}>
        {financeEmojis.chart} Dashboard
      </h1>

      {/* Balance Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {/* Total Balance */}
        <div style={{
          background: `linear-gradient(135deg, ${theme.colors.card}, ${theme.colors.surface})`,
          borderRadius: '16px',
          padding: '24px',
          border: `1px solid ${theme.colors.border}`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: theme.colors.primary,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
            }}>
              {financeEmojis.wallet}
            </div>
            <span style={{ color: theme.colors.textSecondary, fontSize: '14px' }}>Total Balance</span>
          </div>
          <div style={{ fontSize: '32px', fontWeight: 700, color: theme.colors.text }}>
            {formatCurrency(balance.balance)}
          </div>
        </div>

        {/* Income */}
        <div style={{
          background: `linear-gradient(135deg, ${theme.colors.card}, ${theme.colors.surface})`,
          borderRadius: '16px',
          padding: '24px',
          border: `1px solid ${theme.colors.border}`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: theme.colors.success,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
            }}>
              {financeEmojis.chart_up}
            </div>
            <span style={{ color: theme.colors.textSecondary, fontSize: '14px' }}>Income</span>
          </div>
          <div style={{ fontSize: '32px', fontWeight: 700, color: theme.colors.success }}>
            {formatCurrency(balance.income)}
          </div>
        </div>

        {/* Expenses */}
        <div style={{
          background: `linear-gradient(135deg, ${theme.colors.card}, ${theme.colors.surface})`,
          borderRadius: '16px',
          padding: '24px',
          border: `1px solid ${theme.colors.border}`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: theme.colors.error,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
            }}>
              {financeEmojis.chart_down}
            </div>
            <span style={{ color: theme.colors.textSecondary, fontSize: '14px' }}>Expenses</span>
          </div>
          <div style={{ fontSize: '32px', fontWeight: 700, color: theme.colors.error }}>
            {formatCurrency(balance.expense)}
          </div>
        </div>
      </div>

      {/* AI Insights Quick View */}
      {topInsights.length > 0 && (
        <div style={{
          background: `linear-gradient(135deg, ${theme.colors.primary}10, ${theme.colors.primary}05)`,
          borderRadius: '16px',
          padding: '20px',
          border: `1px solid ${theme.colors.primary}30`,
          marginBottom: '24px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '24px' }}>{aiEmojis.sparkle}</span>
              <span style={{ color: theme.colors.text, fontWeight: 600 }}>AI Insights</span>
            </div>
            <Link 
              to="/insights" 
              style={{ 
                color: theme.colors.primary, 
                fontSize: '14px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '4px',
                textDecoration: 'none',
              }}
            >
              View All {actionEmojis.next}
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {topInsights.map(insight => (
              <div
                key={insight.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  background: theme.colors.card,
                  borderRadius: '10px',
                }}
              >
                <span style={{ fontSize: '20px' }}>{aiEmojis.lightbulb}</span>
                <span style={{ color: theme.colors.textSecondary, fontSize: '14px', flex: 1 }}>
                  {insight.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Budget Progress */}
      {budgets.length > 0 && (
        <div style={{
          background: theme.colors.card,
          borderRadius: '16px',
          padding: '24px',
          border: `1px solid ${theme.colors.border}`,
          marginBottom: '24px',
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: theme.colors.text, marginBottom: '16px' }}>
            {navEmojis.budgets} Monthly Budget
          </h2>
          <div style={{ marginBottom: '12px' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginBottom: '8px',
              fontSize: '14px'
            }}>
              <span style={{ color: theme.colors.textSecondary }}>
                Spent: {formatCurrency(totalSpent)}
              </span>
              <span style={{ color: theme.colors.textSecondary }}>
                Budget: {formatCurrency(totalBudget)}
              </span>
            </div>
            <div style={{
              height: '8px',
              background: theme.colors.surface,
              borderRadius: '4px',
              overflow: 'hidden',
            }}>
              <div style={{
                width: `${Math.min((totalSpent / totalBudget) * 100, 100)}%`,
                height: '100%',
                background: totalSpent > totalBudget ? theme.colors.error : theme.colors.primary,
                borderRadius: '4px',
                transition: 'width 0.3s ease',
              }} />
            </div>
          </div>
          {alerts.length > 0 && (
            <div style={{ 
              marginTop: '12px', 
              padding: '12px', 
              background: `${theme.colors.error}20`,
              borderRadius: '8px',
              borderLeft: `3px solid ${theme.colors.error}`,
            }}>
              <p style={{ color: theme.colors.error, fontSize: '14px' }}>
                {statusEmojis.warning} {alerts.length} budget{alerts.length > 1 ? 's are' : ' is'} over threshold
              </p>
            </div>
          )}
        </div>
      )}

      {/* Recent Transactions */}
      <div style={{
        background: theme.colors.card,
        borderRadius: '16px',
        padding: '24px',
        border: `1px solid ${theme.colors.border}`,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: theme.colors.text }}>
            {navEmojis.transactions} Recent Transactions
          </h2>
          <Link 
            to="/transactions" 
            style={{ 
              color: theme.colors.primary, 
              fontSize: '14px', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '4px',
              textDecoration: 'none',
            }}
          >
            View All {actionEmojis.next}
          </Link>
        </div>
        
        {recentTransactions.length === 0 ? (
          <p style={{ color: theme.colors.textMuted, textAlign: 'center', padding: '32px' }}>
            No transactions yet. Add your first transaction!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {recentTransactions.map(transaction => (
              <div
                key={transaction.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px',
                  background: theme.colors.surface,
                  borderRadius: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: transaction.categoryColor || theme.colors.primary,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px',
                  }}>
                    {transaction.categoryIcon || '💰'}
                  </div>
                  <div>
                    <div style={{ color: theme.colors.text, fontWeight: 500 }}>
                      {transaction.description || transaction.categoryName || 'Uncategorized'}
                    </div>
                    <div style={{ color: theme.colors.textMuted, fontSize: '12px' }}>
                      {new Date(transaction.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div style={{ 
                  color: transaction.type === 'income' ? theme.colors.success : theme.colors.error,
                  fontWeight: 600,
                  fontSize: '16px',
                }}>
                  {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Import missing emoji
const navEmojis = {
  budgets: '🎯',
  transactions: '📄',
};
