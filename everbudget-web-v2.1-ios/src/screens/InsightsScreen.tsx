import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { generateInsights, generateAISummary, predictSpending, dismissInsight } from '@/store/slices/aiInsightsSlice';
import { useTheme } from '@/theme';
import { formatCurrency } from '@/utils/format';
import { aiEmojis, financeEmojis, actionEmojis } from '@/constants/emojis';

const severityEmojis: Record<string, string> = {
  high: '🔴',
  medium: '🟡',
  low: '🟢',
};

const typeEmojis: Record<string, string> = {
  spending_pattern: '📊',
  saving_opportunity: '💰',
  budget_alert: '⚠️',
  trend: '📈',
  tip: '💡',
};

export default function InsightsScreen() {
  const dispatch = useAppDispatch();
  const { theme } = useTheme();
  const { 
    insights, 
    summary, 
    predictedSpending, 
    isLoading 
  } = useAppSelector(state => state.aiInsights);

  useEffect(() => {
    dispatch(generateInsights());
    dispatch(generateAISummary());
    dispatch(predictSpending());
  }, [dispatch]);

  const handleDismiss = (id: string) => {
    dispatch(dismissInsight(id));
  };

  const refreshInsights = () => {
    dispatch(generateInsights());
    dispatch(generateAISummary());
    dispatch(predictSpending());
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '24px' 
      }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 600, color: theme.colors.text }}>
            {aiEmojis.robot} AI Insights
          </h1>
          <p style={{ color: theme.colors.textMuted, marginTop: '4px' }}>
            Smart analysis of your spending patterns
          </p>
        </div>
        <button
          onClick={refreshInsights}
          disabled={isLoading}
          style={{
            padding: '12px 20px',
            background: theme.colors.primary,
            border: 'none',
            borderRadius: '10px',
            color: '#fff',
            fontSize: '14px',
            fontWeight: 600,
            cursor: isLoading ? 'not-allowed' : 'pointer',
            opacity: isLoading ? 0.7 : 1,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span style={{ fontSize: '18px' }}>{aiEmojis.sparkle}</span>
          {isLoading ? 'Analyzing...' : 'Refresh'}
        </button>
      </div>

      {/* AI Summary Cards */}
      {summary && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}>
          {/* Net Savings */}
          <div style={{
            background: theme.colors.card,
            borderRadius: '16px',
            padding: '20px',
            border: `1px solid ${theme.colors.border}`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '10px',
                background: summary.netSavings >= 0 ? theme.colors.success : theme.colors.error,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '28px',
              }}>
                {summary.netSavings >= 0 ? financeEmojis.chart_up : financeEmojis.chart_down}
              </div>
              <span style={{ color: theme.colors.textSecondary, fontSize: '14px' }}>Net Savings</span>
            </div>
            <div style={{ 
              fontSize: '28px', 
              fontWeight: 700, 
              color: summary.netSavings >= 0 ? theme.colors.success : theme.colors.error 
            }}>
              {formatCurrency(summary.netSavings)}
            </div>
          </div>

          {/* Predicted Next Month */}
          <div style={{
            background: theme.colors.card,
            borderRadius: '16px',
            padding: '20px',
            border: `1px solid ${theme.colors.border}`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '10px',
                background: theme.colors.accent,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '28px',
              }}>
                {aiEmojis.crystal_ball}
              </div>
              <span style={{ color: theme.colors.textSecondary, fontSize: '14px' }}>Predicted Spending</span>
            </div>
            <div style={{ fontSize: '28px', fontWeight: 700, color: theme.colors.text }}>
              {formatCurrency(predictedSpending)}
            </div>
            <div style={{ color: theme.colors.textMuted, fontSize: '12px', marginTop: '4px' }}>
              Next month estimate
            </div>
          </div>

          {/* Savings Rate */}
          <div style={{
            background: theme.colors.card,
            borderRadius: '16px',
            padding: '20px',
            border: `1px solid ${theme.colors.border}`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '10px',
                background: theme.colors.primary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '28px',
              }}>
                {financeEmojis.piggy_bank}
              </div>
              <span style={{ color: theme.colors.textSecondary, fontSize: '14px' }}>Savings Rate</span>
            </div>
            <div style={{ fontSize: '28px', fontWeight: 700, color: theme.colors.text }}>
              {summary.totalIncome > 0 
                ? `${((summary.netSavings / summary.totalIncome) * 100).toFixed(1)}%` 
                : '0%'}
            </div>
            <div style={{ color: theme.colors.textMuted, fontSize: '12px', marginTop: '4px' }}>
              Of total income
            </div>
          </div>
        </div>
      )}

      {/* Top Spending Categories */}
      {summary && summary.topSpendingCategories.length > 0 && (
        <div style={{
          background: theme.colors.card,
          borderRadius: '16px',
          padding: '24px',
          border: `1px solid ${theme.colors.border}`,
          marginBottom: '24px',
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: theme.colors.text, marginBottom: '16px' }}>
            {financeEmojis.chart} Top Spending Categories
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {summary.topSpendingCategories.map((category, index) => (
              <div key={category.categoryId} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ color: theme.colors.textMuted, fontSize: '14px', width: '24px' }}>
                  #{index + 1}
                </span>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '10px',
                  background: category.categoryColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                }}>
                  {category.categoryIcon || '💰'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ color: theme.colors.text, fontWeight: 500 }}>
                    {category.categoryName}
                  </div>
                  <div style={{ 
                    height: '6px', 
                    background: theme.colors.surface, 
                    borderRadius: '3px',
                    marginTop: '6px',
                    overflow: 'hidden',
                  }}>
                    <div style={{
                      width: `${category.percentage}%`,
                      height: '100%',
                      background: category.categoryColor,
                      borderRadius: '3px',
                    }} />
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: theme.colors.text, fontWeight: 600 }}>
                    {formatCurrency(category.amount)}
                  </div>
                  <div style={{ color: theme.colors.textMuted, fontSize: '12px' }}>
                    {category.percentage}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Insights */}
      <div style={{
        background: theme.colors.card,
        borderRadius: '16px',
        padding: '24px',
        border: `1px solid ${theme.colors.border}`,
        marginBottom: '24px',
      }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: theme.colors.text, marginBottom: '16px' }}>
          {aiEmojis.brain} Smart Insights
        </h2>
        
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '48px', color: theme.colors.textMuted }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>{aiEmojis.robot}</div>
            <p>AI is analyzing your spending patterns...</p>
          </div>
        ) : insights.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px', color: theme.colors.textMuted }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>{aiEmojis.lightbulb}</div>
            <p>Add more transactions to get AI-powered insights!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {insights.map(insight => (
              <div
                key={insight.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px',
                  padding: '16px',
                  background: `${theme.colors.primary}10`,
                  border: `1px solid ${theme.colors.primary}30`,
                  borderRadius: '12px',
                }}
              >
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '10px',
                  background: theme.colors.primary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontSize: '24px',
                }}>
                  {typeEmojis[insight.type] || aiEmojis.lightbulb}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    color: theme.colors.text, 
                    fontWeight: 600, 
                    fontSize: '16px',
                    marginBottom: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}>
                    {insight.title}
                    <span>{severityEmojis[insight.severity]}</span>
                  </div>
                  <div style={{ color: theme.colors.textSecondary, fontSize: '14px' }}>
                    {insight.message}
                  </div>
                  {insight.value && (
                    <div style={{ 
                      color: theme.colors.primary, 
                      fontWeight: 600, 
                      fontSize: '14px',
                      marginTop: '8px',
                    }}>
                      {formatCurrency(insight.value)}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleDismiss(insight.id)}
                  style={{
                    padding: '8px',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    borderRadius: '6px',
                    color: theme.colors.textMuted,
                    fontSize: '18px',
                  }}
                >
                  {actionEmojis.close}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recommendations */}
      {summary && summary.recommendations.length > 0 && (
        <div style={{
          background: `linear-gradient(135deg, ${theme.colors.card}, ${theme.colors.surface})`,
          borderRadius: '16px',
          padding: '24px',
          border: `1px solid ${theme.colors.border}`,
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: theme.colors.text, marginBottom: '16px' }}>
            {aiEmojis.lightbulb} Personalized Recommendations
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {summary.recommendations.map((rec, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  padding: '12px',
                  background: theme.colors.background,
                  borderRadius: '10px',
                }}
              >
                <span style={{ fontSize: '20px' }}>{aiEmojis.lightbulb}</span>
                <span style={{ color: theme.colors.textSecondary, fontSize: '14px' }}>
                  {rec}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
