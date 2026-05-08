import { useEffect, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { generateInsights, generateAISummary, predictSpending, refreshInsights, dismissInsight } from '@/store/slices/aiInsightsSlice';
import { useTheme } from '@/theme';
import { formatCurrency } from '@/utils/format';
import { aiEmojis, financeEmojis, actionEmojis } from '@/constants/emojis';
import type { AIInsight, InsightType, InsightSeverity } from '@/types';

// Severity configuration
const severityConfig: Record<InsightSeverity, { emoji: string; color: string; bgColor: string; label: string }> = {
  critical: { 
    emoji: '🔴', 
    color: '#ef4444', 
    bgColor: '#fef2f2',
    label: 'Critical'
  },
  warning: { 
    emoji: '🟡', 
    color: '#f59e0b', 
    bgColor: '#fffbeb',
    label: 'Warning'
  },
  info: { 
    emoji: '🔵', 
    color: '#3b82f6', 
    bgColor: '#eff6ff',
    label: 'Info'
  },
};

// Type configuration
const typeConfig: Record<InsightType, { emoji: string; label: string; color: string }> = {
  spending: { emoji: '📊', label: 'Spending', color: '#8b5cf6' },
  budget: { emoji: '🎯', label: 'Budget', color: '#ec4899' },
  saving: { emoji: '💰', label: 'Savings', color: '#10b981' },
  trend: { emoji: '📈', label: 'Trend', color: '#3b82f6' },
  alert: { emoji: '⚠️', label: 'Alert', color: '#f59e0b' },
};

// Type filter options
const typeFilters: { type: InsightType | 'all'; label: string; emoji: string }[] = [
  { type: 'all', label: 'All', emoji: '🔍' },
  { type: 'budget', label: 'Budgets', emoji: '🎯' },
  { type: 'spending', label: 'Spending', emoji: '📊' },
  { type: 'saving', label: 'Savings', emoji: '💰' },
  { type: 'alert', label: 'Alerts', emoji: '⚠️' },
  { type: 'trend', label: 'Trends', emoji: '📈' },
];

export default function InsightsScreen() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { theme } = useTheme();
  const [selectedFilter, setSelectedFilter] = useState<InsightType | 'all'>('all');
  const [dismissedToast, setDismissedToast] = useState<string | null>(null);
  
  const { 
    insights, 
    summary, 
    predictedSpending, 
    isLoading,
    isRefreshing,
    error,
    lastGenerated,
  } = useAppSelector(state => state.aiInsights);

  // Get auth user from state
  const { user } = useAppSelector(state => state.auth);

  // Initial load - wait for user to be authenticated
  useEffect(() => {
    if (user?.id) {
      dispatch(generateInsights());
      dispatch(generateAISummary());
      dispatch(predictSpending());
    }
  }, [dispatch, user?.id]);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    dispatch(refreshInsights());
  }, [dispatch]);

  // Handle dismiss insight
  const handleDismiss = useCallback((id: string) => {
    dispatch(dismissInsight(id));
    setDismissedToast(id);
    setTimeout(() => setDismissedToast(null), 2000);
  }, [dispatch]);

  // Handle action click
  const handleAction = useCallback((route: string) => {
    navigate(route);
  }, [navigate]);

  // Filter insights
  const filteredInsights = selectedFilter === 'all' 
    ? insights 
    : insights.filter(i => i.type === selectedFilter);

  // Group insights by severity
  const criticalInsights = filteredInsights.filter(i => i.severity === 'critical');
  const warningInsights = filteredInsights.filter(i => i.severity === 'warning');
  const infoInsights = filteredInsights.filter(i => i.severity === 'info');
  const groupedInsights = [...criticalInsights, ...warningInsights, ...infoInsights];

  // Format last generated time
  const getLastGeneratedText = () => {
    if (!lastGenerated) return 'Never';
    const diff = Date.now() - lastGenerated;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    return `${Math.floor(diff / 3600000)}h ago`;
  };

  // Loading state
  if (isLoading && !summary) {
    return (
      <div style={{ 
        padding: '24px', 
        maxWidth: '1200px', 
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
      }}>
        <div style={{ 
          fontSize: '64px', 
          marginBottom: '24px',
          animation: 'pulse 2s infinite',
        }}>
          {aiEmojis.robot}
        </div>
        <h2 style={{ 
          fontSize: '24px', 
          fontWeight: 600, 
          color: theme.colors.text,
          marginBottom: '8px',
        }}>
          Laura AI is analyzing your finances...
        </h2>
        <p style={{ color: theme.colors.textMuted }}>
          Processing transactions, budgets, and spending patterns
        </p>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.7; transform: scale(1.05); }
          }
        `}</style>
      </div>
    );
  }

  // Error state
  if (error && !summary) {
    return (
      <div style={{ 
        padding: '24px', 
        maxWidth: '1200px', 
        margin: '0 auto',
      }}>
        <div style={{
          background: theme.colors.error + '10',
          border: `1px solid ${theme.colors.error}30`,
          borderRadius: '16px',
          padding: '48px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
          <h2 style={{ color: theme.colors.error, marginBottom: '8px' }}>
            Failed to Load Insights
          </h2>
          <p style={{ color: theme.colors.textSecondary, marginBottom: '24px' }}>
            {error}
          </p>
          <button
            onClick={handleRefresh}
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
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: theme.colors.text }}>
            {aiEmojis.robot} Laura AI Insights
          </h1>
          <p style={{ color: theme.colors.textMuted, marginTop: '4px', fontSize: '14px' }}>
            Smart analysis of your spending patterns • Updated {getLastGeneratedText()}
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          style={{
            padding: '12px 20px',
            background: theme.colors.primary,
            border: 'none',
            borderRadius: '10px',
            color: '#fff',
            fontSize: '14px',
            fontWeight: 600,
            cursor: isRefreshing ? 'not-allowed' : 'pointer',
            opacity: isRefreshing ? 0.7 : 1,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s',
          }}
        >
          <span style={{ 
            fontSize: '18px',
            animation: isRefreshing ? 'spin 1s linear infinite' : 'none',
          }}>
            {aiEmojis.sparkle}
          </span>
          {isRefreshing ? 'Analyzing...' : 'Refresh'}
        </button>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}>
          {/* Net Savings */}
          <SummaryCard
            theme={theme}
            icon={summary.netSavings >= 0 ? financeEmojis.chart_up : financeEmojis.chart_down}
            iconColor={summary.netSavings >= 0 ? theme.colors.success : theme.colors.error}
            label="Net Savings"
            value={formatCurrency(summary.netSavings)}
            valueColor={summary.netSavings >= 0 ? theme.colors.success : theme.colors.error}
          />

          {/* Predicted Next Month */}
          <SummaryCard
            theme={theme}
            icon={aiEmojis.crystal_ball}
            iconColor={theme.colors.accent}
            label="Predicted Spending"
            value={formatCurrency(predictedSpending)}
            subtext="Next month estimate"
          />

          {/* Savings Rate */}
          <SummaryCard
            theme={theme}
            icon={financeEmojis.piggy_bank}
            iconColor={theme.colors.primary}
            label="Savings Rate"
            value={summary.totalIncome > 0 ? `${summary.savingsRate.toFixed(1)}%` : '0%'}
            subtext="Of total income"
            trend={summary.savingsRate >= 20 ? 'good' : summary.savingsRate >= 10 ? 'neutral' : 'bad'}
          />

          {/* Total Budgets */}
          <SummaryCard
            theme={theme}
            icon={financeEmojis.wallet}
            iconColor="#8b5cf6"
            label="Active Budgets"
            value={`${summary.topSpendingCategories.length}`}
            subtext="Categories tracked"
          />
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
            {summary.topSpendingCategories.slice(0, 5).map((category, index) => (
              <div key={category.categoryId} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ 
                  color: theme.colors.textMuted, 
                  fontSize: '14px', 
                  width: '28px',
                  fontWeight: 600,
                }}>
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
                  <div style={{ 
                    color: theme.colors.text, 
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}>
                    {category.categoryName}
                    <span style={{ 
                      fontSize: '12px', 
                      color: theme.colors.textMuted,
                      fontWeight: 400,
                    }}>
                      {category.count} transactions
                    </span>
                  </div>
                  <div style={{ 
                    height: '6px', 
                    background: theme.colors.surface, 
                    borderRadius: '3px',
                    marginTop: '6px',
                    overflow: 'hidden',
                  }}>
                    <div style={{
                      width: `${Math.min(category.percentage, 100)}%`,
                      height: '100%',
                      background: category.categoryColor,
                      borderRadius: '3px',
                      transition: 'width 0.5s ease',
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

      {/* Type Filters */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '16px',
        flexWrap: 'wrap',
      }}>
        {typeFilters.map(filter => (
          <button
            key={filter.type}
            onClick={() => setSelectedFilter(filter.type)}
            style={{
              padding: '8px 16px',
              borderRadius: '20px',
              border: 'none',
              background: selectedFilter === filter.type ? theme.colors.primary : theme.colors.surface,
              color: selectedFilter === filter.type ? '#fff' : theme.colors.text,
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s',
            }}
          >
            <span>{filter.emoji}</span>
            {filter.label}
            {filter.type !== 'all' && (
              <span style={{
                background: selectedFilter === filter.type ? 'rgba(255,255,255,0.2)' : theme.colors.card,
                padding: '2px 6px',
                borderRadius: '10px',
                fontSize: '11px',
              }}>
                {insights.filter(i => i.type === filter.type).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* AI Insights */}
      <div style={{
        background: theme.colors.card,
        borderRadius: '16px',
        padding: '24px',
        border: `1px solid ${theme.colors.border}`,
        marginBottom: '24px',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: theme.colors.text }}>
            {aiEmojis.brain} Smart Insights
          </h2>
          <span style={{ 
            fontSize: '13px', 
            color: theme.colors.textMuted,
            background: theme.colors.surface,
            padding: '4px 12px',
            borderRadius: '12px',
          }}>
            {groupedInsights.length} insights
          </span>
        </div>
        
        {isRefreshing && (
          <div style={{
            padding: '12px 16px',
            background: theme.colors.primary + '10',
            borderRadius: '10px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: theme.colors.primary,
            fontSize: '14px',
          }}>
            <span style={{ animation: 'spin 1s linear infinite' }}>🔄</span>
            Refreshing insights...
          </div>
        )}
        
        {groupedInsights.length === 0 ? (
          <EmptyState 
            theme={theme} 
            icon={selectedFilter === 'all' ? aiEmojis.lightbulb : '🔍'}
            message={selectedFilter === 'all' 
              ? 'Add more transactions to get AI-powered insights!'
              : `No ${selectedFilter} insights found. Try a different filter.`
            }
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {groupedInsights.map(insight => (
              <InsightCard
                key={insight.id}
                insight={insight}
                theme={theme}
                onDismiss={() => handleDismiss(insight.id)}
                onAction={() => insight.action && handleAction(insight.action.route)}
                isDismissed={dismissedToast === insight.id}
              />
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
                  padding: '16px',
                  background: theme.colors.background,
                  borderRadius: '12px',
                  border: `1px solid ${theme.colors.border}`,
                }}
              >
                <span style={{ fontSize: '20px', flexShrink: 0 }}>
                  {rec.startsWith('🌟') ? '🌟' : 
                   rec.startsWith('⚠️') ? '⚠️' :
                   rec.startsWith('💡') ? '💡' :
                   rec.startsWith('🛡️') ? '🛡️' :
                   rec.startsWith('🎯') ? '🎯' :
                   rec.startsWith('🍽️') ? '🍽️' :
                   rec.startsWith('💼') ? '💼' :
                   rec.startsWith('📱') ? '📱' : '💡'}
                </span>
                <span style={{ color: theme.colors.textSecondary, fontSize: '14px', lineHeight: 1.5 }}>
                  {rec.replace(/^[🌟⚠️💡🛡️🎯🍽️💼📱]\s*/, '')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

// Summary Card Component
interface SummaryCardProps {
  theme: any;
  icon: string;
  iconColor: string;
  label: string;
  value: string;
  valueColor?: string;
  subtext?: string;
  trend?: 'good' | 'neutral' | 'bad';
}

function SummaryCard({ theme, icon, iconColor, label, value, valueColor, subtext, trend }: SummaryCardProps) {
  return (
    <div style={{
      background: theme.colors.card,
      borderRadius: '16px',
      padding: '20px',
      border: `1px solid ${theme.colors.border}`,
      transition: 'transform 0.2s, box-shadow 0.2s',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '12px',
          background: iconColor + '20',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '28px',
        }}>
          {icon}
        </div>
        <span style={{ color: theme.colors.textSecondary, fontSize: '14px' }}>{label}</span>
      </div>
      <div style={{ 
        fontSize: '28px', 
        fontWeight: 700, 
        color: valueColor || theme.colors.text,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}>
        {value}
        {trend && (
          <span style={{
            fontSize: '12px',
            padding: '4px 8px',
            borderRadius: '8px',
            background: trend === 'good' ? theme.colors.success + '20' : 
                        trend === 'bad' ? theme.colors.error + '20' : 
                        theme.colors.warning + '20',
            color: trend === 'good' ? theme.colors.success : 
                   trend === 'bad' ? theme.colors.error : 
                   theme.colors.warning,
          }}>
            {trend === 'good' ? 'Good' : trend === 'bad' ? 'Needs Attention' : 'Fair'}
          </span>
        )}
      </div>
      {subtext && (
        <div style={{ color: theme.colors.textMuted, fontSize: '12px', marginTop: '4px' }}>
          {subtext}
        </div>
      )}
    </div>
  );
}

// Insight Card Component
interface InsightCardProps {
  insight: AIInsight;
  theme: any;
  onDismiss: () => void;
  onAction: () => void;
  isDismissed: boolean;
}

function InsightCard({ insight, theme, onDismiss, onAction, isDismissed }: InsightCardProps) {
  const config = severityConfig[insight.severity];
  const typeInfo = typeConfig[insight.type];
  
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '16px',
        padding: '16px',
        background: isDismissed ? theme.colors.success + '10' : config.bgColor,
        border: `1px solid ${isDismissed ? theme.colors.success + '30' : config.color}30`,
        borderRadius: '12px',
        transition: 'all 0.3s ease',
        opacity: isDismissed ? 0.7 : 1,
      }}
    >
      {/* Icon */}
      <div style={{
        width: '44px',
        height: '44px',
        borderRadius: '10px',
        background: typeInfo.color + '20',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        fontSize: '24px',
      }}>
        {typeInfo.emoji}
      </div>
      
      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ 
          color: theme.colors.text, 
          fontWeight: 600, 
          fontSize: '15px',
          marginBottom: '4px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          flexWrap: 'wrap',
        }}>
          {insight.title}
          <span style={{
            fontSize: '11px',
            padding: '2px 8px',
            borderRadius: '10px',
            background: config.color + '20',
            color: config.color,
            fontWeight: 500,
          }}>
            {config.label}
          </span>
        </div>
        <div style={{ color: theme.colors.textSecondary, fontSize: '14px', lineHeight: 1.5 }}>
          {insight.description}
        </div>
        
        {/* Amount and Percentage */}
        <div style={{ 
          display: 'flex', 
          gap: '16px', 
          marginTop: '8px',
          alignItems: 'center',
        }}>
          {insight.amount !== undefined && insight.amount > 0 && (
            <div style={{ 
              color: typeInfo.color, 
              fontWeight: 600, 
              fontSize: '14px',
            }}>
              {formatCurrency(insight.amount)}
            </div>
          )}
          {insight.percentage !== undefined && insight.percentage > 0 && (
            <div style={{ 
              color: theme.colors.textMuted, 
              fontSize: '13px',
            }}>
              {insight.percentage.toFixed(0)}% change
            </div>
          )}
        </div>
        
        {/* Action Button */}
        {insight.action && !isDismissed && (
          <button
            onClick={onAction}
            style={{
              marginTop: '12px',
              padding: '8px 16px',
              background: typeInfo.color + '15',
              border: 'none',
              borderRadius: '8px',
              color: typeInfo.color,
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = typeInfo.color + '25';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = typeInfo.color + '15';
            }}
          >
            {insight.action.label}
            <span>→</span>
          </button>
        )}
        
        {isDismissed && (
          <div style={{
            marginTop: '8px',
            color: theme.colors.success,
            fontSize: '13px',
            fontWeight: 500,
          }}>
            ✓ Insight dismissed
          </div>
        )}
      </div>
      
      {/* Dismiss Button */}
      {!isDismissed && (
        <button
          onClick={onDismiss}
          style={{
            padding: '8px',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            borderRadius: '6px',
            color: theme.colors.textMuted,
            fontSize: '18px',
            flexShrink: 0,
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = theme.colors.surface;
            e.currentTarget.style.color = theme.colors.error;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = theme.colors.textMuted;
          }}
          title="Dismiss insight"
        >
          {actionEmojis.close}
        </button>
      )}
    </div>
  );
}

// Empty State Component
function EmptyState({ theme, icon, message }: { theme: any; icon: string; message: string }) {
  return (
    <div style={{ 
      textAlign: 'center', 
      padding: '48px', 
      color: theme.colors.textMuted,
    }}>
      <div style={{ fontSize: '48px', marginBottom: '12px' }}>{icon}</div>
      <p>{message}</p>
    </div>
  );
}
