import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loadBudgets, addBudget, deleteBudget } from '@/store/slices/budgetSlice';
import { loadCategories } from '@/store/slices/categorySlice';
import { useTheme } from '@/theme';
import { formatCurrency } from '@/utils/format';
import { actionEmojis, statusEmojis } from '@/constants/emojis';

export default function BudgetScreen() {
  const dispatch = useAppDispatch();
  const { theme } = useTheme();
  const { items: budgets, alerts, isLoading } = useAppSelector(state => state.budgets);
  const { expenseCategories } = useAppSelector(state => state.categories);
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');

  useEffect(() => {
    dispatch(loadBudgets());
    dispatch(loadCategories());
  }, [dispatch]);

  const handleAddBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;

    try {
      await dispatch(addBudget({
        amount: parseFloat(amount),
        period,
        categoryId: categoryId || '',
        startDate: Date.now(),
        alertThreshold: 80,
      })).unwrap();

      setAmount('');
      setCategoryId('');
      setShowAddForm(false);
      dispatch(loadBudgets());
    } catch (error) {
      alert('Failed to create budget');
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this budget?')) {
      dispatch(deleteBudget(id));
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 600, color: theme.colors.text }}>
          🎯 Budgets
        </h1>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          style={{
            padding: '12px 20px',
            background: theme.colors.primary,
            border: 'none',
            borderRadius: '10px',
            color: '#fff',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span style={{ fontSize: '18px' }}>{actionEmojis.add}</span>
          Add Budget
        </button>
      </div>

      {/* Add Budget Form */}
      {showAddForm && (
        <div style={{
          background: theme.colors.card,
          borderRadius: '16px',
          padding: '24px',
          border: `1px solid ${theme.colors.border}`,
          marginBottom: '24px',
        }}>
          <h3 style={{ color: theme.colors.text, marginBottom: '16px' }}>Create New Budget</h3>
          <form onSubmit={handleAddBudget} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: theme.colors.textSecondary, fontSize: '14px', marginBottom: '8px' }}>
                  Amount 💵
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '14px',
                    background: theme.colors.surface,
                    border: `1px solid ${theme.colors.border}`,
                    borderRadius: '10px',
                    color: theme.colors.text,
                    fontSize: '16px',
                    outline: 'none',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: theme.colors.textSecondary, fontSize: '14px', marginBottom: '8px' }}>
                  Period 📅
                </label>
                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value as 'weekly' | 'monthly' | 'yearly')}
                  style={{
                    width: '100%',
                    padding: '14px',
                    background: theme.colors.surface,
                    border: `1px solid ${theme.colors.border}`,
                    borderRadius: '10px',
                    color: theme.colors.text,
                    fontSize: '16px',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value="weekly">📆 Weekly</option>
                  <option value="monthly">📅 Monthly</option>
                  <option value="yearly">📊 Yearly</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', color: theme.colors.textSecondary, fontSize: '14px', marginBottom: '8px' }}>
                  Category 🏷️ (optional)
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '14px',
                    background: theme.colors.surface,
                    border: `1px solid ${theme.colors.border}`,
                    borderRadius: '10px',
                    color: theme.colors.text,
                    fontSize: '16px',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">📊 All Categories</option>
                  {expenseCategories.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                style={{
                  padding: '12px 24px',
                  background: 'transparent',
                  border: `1px solid ${theme.colors.border}`,
                  borderRadius: '10px',
                  color: theme.colors.text,
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                ❌ Cancel
              </button>
              <button
                type="submit"
                style={{
                  padding: '12px 24px',
                  background: theme.colors.primary,
                  border: 'none',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                ✨ Create Budget
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Alerts */}
      {alerts.length > 0 && (
        <div style={{
          background: `${theme.colors.error}15`,
          borderRadius: '12px',
          padding: '16px',
          border: `1px solid ${theme.colors.error}40`,
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <span style={{ fontSize: '24px' }}>{statusEmojis.warning}</span>
          <span style={{ color: theme.colors.text }}>
            {alerts.length} budget{alerts.length > 1 ? 's are' : ' is'} over 80% spent
          </span>
        </div>
      )}

      {/* Budgets List */}
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '48px', color: theme.colors.textMuted }}>
          <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
          <p>Loading budgets...</p>
        </div>
      ) : budgets.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '64px 24px', 
          background: theme.colors.card,
          borderRadius: '16px',
          border: `1px solid ${theme.colors.border}`,
        }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>🎯</div>
          <p style={{ color: theme.colors.textMuted, fontSize: '16px' }}>
            No budgets yet. Create your first budget to track your spending!
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
          {budgets.map(budget => {
            const percentage = budget.percentageUsed || 0;
            const isOverBudget = percentage >= 100;
            const isNearLimit = percentage >= 80 && !isOverBudget;
            
            return (
              <div
                key={budget.id}
                style={{
                  background: theme.colors.card,
                  borderRadius: '16px',
                  padding: '20px',
                  border: `1px solid ${isOverBudget ? theme.colors.error : isNearLimit ? theme.colors.warning : theme.colors.border}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '28px' }}>{budget.categoryIcon || '📊'}</span>
                      <span style={{ color: theme.colors.text, fontWeight: 600, fontSize: '16px' }}>
                        {budget.categoryName || 'Overall Budget'}
                      </span>
                    </div>
                    <span style={{ color: theme.colors.textMuted, fontSize: '13px', textTransform: 'capitalize' }}>
                      {budget.period} • Alert at {Math.round(budget.alertThreshold)}%
                    </span>
                  </div>
                  <button
                    onClick={() => handleDelete(budget.id)}
                    style={{
                      padding: '8px',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      borderRadius: '8px',
                      color: theme.colors.textMuted,
                      fontSize: '18px',
                    }}
                  >
                    {actionEmojis.delete}
                  </button>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: theme.colors.textMuted, fontSize: '14px' }}>
                      {formatCurrency(budget.spent || 0)} spent
                    </span>
                    <span style={{ color: theme.colors.text, fontWeight: 600, fontSize: '14px' }}>
                      {formatCurrency(budget.amount)}
                    </span>
                  </div>
                  <div style={{
                    height: '8px',
                    background: theme.colors.surface,
                    borderRadius: '4px',
                    overflow: 'hidden',
                  }}>
                    <div style={{
                      width: `${Math.min(percentage, 100)}%`,
                      height: '100%',
                      background: isOverBudget ? theme.colors.error : isNearLimit ? theme.colors.warning : theme.colors.primary,
                      borderRadius: '4px',
                      transition: 'width 0.3s ease',
                    }} />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ 
                    color: isOverBudget ? theme.colors.error : isNearLimit ? theme.colors.warning : theme.colors.success,
                    fontSize: '13px',
                    fontWeight: 500,
                  }}>
                    {isOverBudget 
                      ? `🔴 Over by ${formatCurrency((budget.spent || 0) - budget.amount)}` 
                      : `${formatCurrency(budget.remaining || 0)} remaining`}
                  </span>
                  <span style={{ color: theme.colors.textMuted, fontSize: '13px' }}>
                    {percentage.toFixed(0)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
