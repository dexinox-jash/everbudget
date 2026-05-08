import { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loadTransactions } from '@/store/slices/transactionSlice';
import { loadCategories } from '@/store/slices/categorySlice';
import { loadBudgets } from '@/store/slices/budgetSlice';
import { generateInsights } from '@/store/slices/aiInsightsSlice';

import { formatCurrency } from '@/utils/format';
import { financeEmojis, aiEmojis, actionEmojis, statusEmojis } from '@/constants/emojis';
import { Link } from 'react-router-dom';

// Circular Progress Component
const CircularProgress = ({ percentage, size = 120, strokeWidth = 10, color }: { 
  percentage: number; 
  size?: number; 
  strokeWidth?: number;
  color: string;
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (Math.min(percentage, 100) / 100) * circumference;

  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="#2A2A2A"
        strokeWidth={strokeWidth}
        fill="none"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color}
        strokeWidth={strokeWidth}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 0.5s ease' }}
      />
    </svg>
  );
};

export default function DashboardScreen() {
  const dispatch = useAppDispatch();

  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  
  const { items: transactions, balance } = useAppSelector(state => state.transactions);
  const { items: budgets, alerts } = useAppSelector(state => state.budgets);
  const { insights } = useAppSelector(state => state.aiInsights);

  useEffect(() => {
    dispatch(loadTransactions());
    dispatch(loadCategories());
    dispatch(loadBudgets());
    dispatch(generateInsights());
  }, [dispatch]);

  // Handle scroll snap detection
  const handleScroll = () => {
    if (scrollRef.current) {
      const scrollLeft = scrollRef.current.scrollLeft;
      const cardWidth = scrollRef.current.offsetWidth * 0.85;
      const index = Math.round(scrollLeft / cardWidth);
      setActiveIndex(index);
    }
  };

  const recentTransactions = transactions.slice(0, 5);
  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const topInsights = insights.slice(0, 3);

  // Budget progress percentage
  const budgetProgress = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  return (
    <div style={{ 
      minHeight: '100vh',
      background: '#0A0A0A',
      paddingBottom: '100px'
    }}>
      {/* Header */}
      <div style={{
        padding: '20px 16px 16px',
        background: 'linear-gradient(180deg, #161616 0%, #0A0A0A 100%)',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            <p style={{
              fontSize: '14px',
              color: '#B0B0B0',
              margin: '0 0 4px 0',
            }}>Good day</p>
            <h1 style={{ 
              fontSize: '24px', 
              fontWeight: 700, 
              color: '#FFFFFF',
              margin: 0,
            }}>
              Dashboard
            </h1>
          </div>
          <Link
            to="/chat"
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #8B0000 0%, #4A0000 100%)',
              border: '1px solid rgba(139, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textDecoration: 'none',
              fontSize: '24px',
              boxShadow: '0 4px 16px rgba(139, 0, 0, 0.4)',
              position: 'relative',
              animation: 'aiButtonPulse 2s infinite',
            }}
          >
            {aiEmojis.robot}
            {/* Pulsing ring effect */}
            <span style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              borderRadius: '16px',
              border: '2px solid rgba(139, 0, 0, 0.5)',
              animation: 'aiButtonRing 2s infinite',
            }} />
          </Link>
        </div>
      </div>

      {/* Swipeable Stats Cards */}
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        style={{
          display: 'flex',
          gap: '12px',
          padding: '0 16px 20px',
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {/* Hide scrollbar */}
        <style>{`
          div::-webkit-scrollbar { display: none; }
        `}</style>

        {/* Balance Card */}
        <div style={{
          flex: '0 0 85%',
          scrollSnapAlign: 'start',
          background: 'linear-gradient(145deg, #8B0000 0%, #660000 100%)',
          borderRadius: '20px',
          padding: '24px',
          boxShadow: '0 8px 32px rgba(139, 0, 0, 0.3)',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '20px',
          }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: 'rgba(255,255,255,0.15)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
            }}>
              {financeEmojis.wallet}
            </div>
            <span style={{ 
              color: 'rgba(255,255,255,0.8)', 
              fontSize: '15px',
              fontWeight: 500,
            }}>Total Balance</span>
          </div>
          <div style={{ 
            fontSize: '36px', 
            fontWeight: 700, 
            color: '#FFFFFF',
            letterSpacing: '-0.5px',
          }}>
            {formatCurrency(balance.balance)}
          </div>
        </div>

        {/* Income Card */}
        <div style={{
          flex: '0 0 85%',
          scrollSnapAlign: 'start',
          background: '#161616',
          borderRadius: '20px',
          padding: '24px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
          border: '1px solid #2A2A2A',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '20px',
          }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: 'rgba(34,197,94,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
            }}>
              {financeEmojis.chart_up}
            </div>
            <span style={{ 
              color: '#B0B0B0', 
              fontSize: '15px',
              fontWeight: 500,
            }}>Income</span>
          </div>
          <div style={{ 
            fontSize: '36px', 
            fontWeight: 700, 
            color: '#22C55E',
            letterSpacing: '-0.5px',
          }}>
            {formatCurrency(balance.income)}
          </div>
        </div>

        {/* Expenses Card */}
        <div style={{
          flex: '0 0 85%',
          scrollSnapAlign: 'start',
          background: '#161616',
          borderRadius: '20px',
          padding: '24px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
          border: '1px solid #2A2A2A',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '20px',
          }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: 'rgba(239,68,68,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
            }}>
              {financeEmojis.chart_down}
            </div>
            <span style={{ 
              color: '#B0B0B0', 
              fontSize: '15px',
              fontWeight: 500,
            }}>Expenses</span>
          </div>
          <div style={{ 
            fontSize: '36px', 
            fontWeight: 700, 
            color: '#EF4444',
            letterSpacing: '-0.5px',
          }}>
            {formatCurrency(balance.expense)}
          </div>
        </div>
      </div>

      {/* Scroll Indicators */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '6px',
        marginBottom: '24px',
      }}>
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            style={{
              width: activeIndex === index ? '24px' : '8px',
              height: '8px',
              borderRadius: '4px',
              background: activeIndex === index ? '#8B0000' : '#2A2A2A',
              transition: 'all 0.3s ease',
            }}
          />
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{
        display: 'flex',
        gap: '12px',
        padding: '0 16px 24px',
      }}>
        <Link
          to="/add"
          style={{
            flex: 1,
            height: '56px',
            background: '#8B0000',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            textDecoration: 'none',
            color: '#FFFFFF',
            fontSize: '16px',
            fontWeight: 600,
            boxShadow: '0 4px 16px rgba(139, 0, 0, 0.3)',
          }}
        >
          <span style={{ fontSize: '20px' }}>{actionEmojis.add}</span>
          Add
        </Link>
        <Link
          to="/transactions"
          style={{
            flex: 1,
            height: '56px',
            background: '#161616',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            textDecoration: 'none',
            color: '#FFFFFF',
            fontSize: '16px',
            fontWeight: 600,
            border: '1px solid #2A2A2A',
          }}
        >
          <span style={{ fontSize: '20px' }}>📄</span>
          History
        </Link>
        <Link
          to="/budgets"
          style={{
            flex: 1,
            height: '56px',
            background: '#161616',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            textDecoration: 'none',
            color: '#FFFFFF',
            fontSize: '16px',
            fontWeight: 600,
            border: '1px solid #2A2A2A',
          }}
        >
          <span style={{ fontSize: '20px' }}>🎯</span>
          Budget
        </Link>
      </div>

      {/* Budget Progress Section */}
      {budgets.length > 0 && (
        <div style={{
          margin: '0 16px 24px',
          background: '#161616',
          borderRadius: '20px',
          padding: '24px',
          border: '1px solid #2A2A2A',
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
          }}>
            <h2 style={{ 
              fontSize: '18px', 
              fontWeight: 600, 
              color: '#FFFFFF',
              margin: 0,
            }}>
              Monthly Budget
            </h2>
            <Link 
              to="/budgets" 
              style={{ 
                color: '#8B0000', 
                fontSize: '14px', 
                fontWeight: 500,
                textDecoration: 'none',
              }}
            >
              Details →
            </Link>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
          }}>
            {/* Circular Progress */}
            <div style={{ position: 'relative' }}>
              <CircularProgress 
                percentage={budgetProgress} 
                size={100} 
                strokeWidth={8}
                color={budgetProgress > 100 ? '#EF4444' : budgetProgress > 80 ? '#F59E0B' : '#8B0000'}
              />
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                textAlign: 'center',
              }}>
                <span style={{
                  fontSize: '20px',
                  fontWeight: 700,
                  color: '#FFFFFF',
                }}>{Math.round(budgetProgress)}%</span>
              </div>
            </div>

            <div style={{ flex: 1 }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '8px',
              }}>
                <span style={{ color: '#B0B0B0', fontSize: '14px' }}>Spent</span>
                <span style={{ color: '#FFFFFF', fontSize: '14px', fontWeight: 600 }}>
                  {formatCurrency(totalSpent)}
                </span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '16px',
              }}>
                <span style={{ color: '#B0B0B0', fontSize: '14px' }}>Budget</span>
                <span style={{ color: '#8B0000', fontSize: '14px', fontWeight: 600 }}>
                  {formatCurrency(totalBudget)}
                </span>
              </div>
              {alerts.length > 0 && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 12px',
                  background: 'rgba(239,68,68,0.1)',
                  borderRadius: '10px',
                }}>
                  <span style={{ fontSize: '16px' }}>{statusEmojis.warning}</span>
                  <span style={{ color: '#EF4444', fontSize: '13px', fontWeight: 500 }}>
                    {alerts.length} budget{alerts.length > 1 ? 's' : ''} over limit
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI Insights */}
      {topInsights.length > 0 && (
        <div style={{
          margin: '0 16px 24px',
          background: 'linear-gradient(145deg, rgba(139,0,0,0.15) 0%, rgba(139,0,0,0.05) 100%)',
          borderRadius: '20px',
          padding: '20px',
          border: '1px solid rgba(139,0,0,0.2)',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '16px',
          }}>
            <span style={{ fontSize: '22px' }}>{aiEmojis.sparkle}</span>
            <span style={{ color: '#FFFFFF', fontWeight: 600, fontSize: '17px' }}>
              AI Insights
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {topInsights.map(insight => (
              <div
                key={insight.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px 16px',
                  background: '#161616',
                  borderRadius: '14px',
                  border: '1px solid #2A2A2A',
                }}
              >
                <span style={{ fontSize: '20px' }}>{aiEmojis.lightbulb}</span>
                <span style={{ color: '#B0B0B0', fontSize: '14px', flex: 1, lineHeight: 1.4 }}>
                  {insight.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Floating Action Button (Fixed Position) */}
      <Link
        to="/chat"
        style={{
          position: 'fixed',
          bottom: '100px',
          right: '16px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #8B0000 0%, #4A0000 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '28px',
          boxShadow: '0 4px 20px rgba(139, 0, 0, 0.5)',
          textDecoration: 'none',
          zIndex: 100,
          animation: 'aiFloat 3s ease-in-out infinite',
        }}
      >
        {aiEmojis.robot}
        {/* Pulsing dot indicator */}
        <span style={{
          position: 'absolute',
          top: '2px',
          right: '2px',
          width: '14px',
          height: '14px',
          borderRadius: '50%',
          background: '#22C55E',
          border: '2px solid #0A0A0A',
          animation: 'aiPulse 2s infinite',
        }} />
      </Link>

      {/* Animations */}
      <style>{`
        @keyframes aiButtonPulse {
          0%, 100% { box-shadow: 0 4px 16px rgba(139, 0, 0, 0.4); }
          50% { box-shadow: 0 4px 24px rgba(139, 0, 0, 0.6); }
        }
        @keyframes aiButtonRing {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(1.4); opacity: 0; }
        }
        @keyframes aiFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        @keyframes aiPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
        }
      `}</style>

      {/* Recent Transactions */}
      <div style={{
        margin: '0 16px',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          padding: '0 4px',
        }}>
          <h2 style={{ 
            fontSize: '18px', 
            fontWeight: 600, 
            color: '#FFFFFF',
            margin: 0,
          }}>
            Recent Transactions
          </h2>
          <Link 
            to="/transactions" 
            style={{ 
              color: '#8B0000', 
              fontSize: '14px', 
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            See All →
          </Link>
        </div>
        
        {recentTransactions.length === 0 ? (
          <div style={{
            background: '#161616',
            borderRadius: '20px',
            padding: '48px 24px',
            textAlign: 'center',
            border: '1px solid #2A2A2A',
          }}>
            <div style={{ fontSize: '56px', marginBottom: '16px', opacity: 0.5 }}>📭</div>
            <p style={{ color: '#B0B0B0', fontSize: '15px', margin: 0 }}>
              No transactions yet. Tap Add to get started!
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {recentTransactions.map(transaction => (
              <Link
                key={transaction.id}
                to={`/transactions`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px',
                  background: '#161616',
                  borderRadius: '16px',
                  border: '1px solid #2A2A2A',
                  textDecoration: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '14px',
                    background: transaction.categoryColor || '#8B0000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px',
                  }}>
                    {transaction.categoryIcon || '💰'}
                  </div>
                  <div>
                    <div style={{ 
                      color: '#FFFFFF', 
                      fontWeight: 600,
                      fontSize: '15px',
                      marginBottom: '3px',
                    }}>
                      {transaction.description || transaction.categoryName || 'Uncategorized'}
                    </div>
                    <div style={{ color: '#707070', fontSize: '13px' }}>
                      {new Date(transaction.date).toLocaleDateString(undefined, { 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </div>
                  </div>
                </div>
                <div style={{ 
                  color: transaction.type === 'income' ? '#22C55E' : '#EF4444',
                  fontWeight: 700,
                  fontSize: '16px',
                }}>
                  {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
