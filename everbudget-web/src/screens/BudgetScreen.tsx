import { useEffect, useState, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loadBudgets, addBudget, deleteBudget } from '@/store/slices/budgetSlice';
import { loadCategories } from '@/store/slices/categorySlice';

import { formatCurrency } from '@/utils/format';
import { actionEmojis, statusEmojis, financeEmojis } from '@/constants/emojis';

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

// Circular Progress Component
const CircularProgress = ({ 
  percentage, 
  size = 80, 
  strokeWidth = 8, 
  color,
  children 
}: { 
  percentage: number; 
  size?: number; 
  strokeWidth?: number;
  color: string;
  children?: React.ReactNode;
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  // Cap percentage at 100 for visual display (but allow actual value to exceed)
  const displayPercentage = Math.min(ensureNumber(percentage), 100);
  const offset = circumference - (displayPercentage / 100) * circumference;

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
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
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        textAlign: 'center',
      }}>
        {children}
      </div>
    </div>
  );
};

// Swipeable Budget Card
interface SwipeableBudgetCardProps {
  budget: any;
  onDelete: (id: string) => void;
}

const SwipeableBudgetCard = ({ budget, onDelete }: SwipeableBudgetCardProps) => {
  const [translateX, setTranslateX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(0);
  const currentX = useRef(0);

  // Ensure numeric values with fallbacks
  const percentage = ensureNumber(budget.percentageUsed, 0);
  const spent = ensureNumber(budget.spent, 0);
  const amount = ensureNumber(budget.amount, 0);
  const remaining = ensureNumber(budget.remaining, amount - spent);
  
  const isOverBudget = spent > amount;
  const isNearLimit = percentage >= 80 && !isOverBudget;
  const progressColor = isOverBudget ? '#EF4444' : isNearLimit ? '#F59E0B' : '#8B0000';

  const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    startX.current = clientX;
    currentX.current = clientX;
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isDragging) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    currentX.current = clientX;
    const diff = currentX.current - startX.current;
    
    if (diff < 0) {
      setTranslateX(Math.max(diff, -100));
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    if (translateX < -60) {
      setTranslateX(-80);
    } else {
      setTranslateX(0);
    }
  };

  return (
    <div style={{ position: 'relative', marginBottom: '12px' }}>
      {/* Delete Background */}
      <div style={{
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        width: '80px',
        background: '#EF4444',
        borderRadius: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 0,
      }}>
        <span style={{ fontSize: '24px', color: '#FFFFFF' }}>{actionEmojis.delete}</span>
      </div>

      {/* Card Content */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleTouchStart}
        onMouseMove={handleTouchMove}
        onMouseUp={handleTouchEnd}
        onMouseLeave={handleTouchEnd}
        style={{
          background: '#161616',
          borderRadius: '20px',
          padding: '20px',
          border: `1px solid ${isOverBudget ? '#EF4444' : isNearLimit ? '#F59E0B' : '#2A2A2A'}`,
          transform: `translateX(${translateX}px)`,
          transition: isDragging ? 'none' : 'transform 0.3s ease',
          cursor: 'grab',
          position: 'relative',
          zIndex: 1,
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          {/* Circular Progress */}
          <CircularProgress 
            percentage={percentage} 
            size={70} 
            strokeWidth={6}
            color={progressColor}
          >
            <span style={{ fontSize: '18px' }}>{budget.categoryIcon || '📊'}</span>
          </CircularProgress>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '4px',
            }}>
              <span style={{ 
                color: '#FFFFFF', 
                fontWeight: 600, 
                fontSize: '16px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                {budget.categoryName || 'Overall Budget'}
              </span>
            </div>
            <span style={{ 
              color: '#707070', 
              fontSize: '12px',
              textTransform: 'capitalize',
              display: 'block',
              marginBottom: '8px',
            }}>
              {budget.period} • Alert at {Math.round(ensureNumber(budget.alertThreshold, 80))}%
            </span>
            
            {/* Amount Row */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <div>
                <span style={{ 
                  color: '#B0B0B0', 
                  fontSize: '12px',
                  display: 'block',
                }}>
                  {formatCurrency(spent)} / {formatCurrency(amount)}
                </span>
              </div>
              <span style={{ 
                color: isOverBudget ? '#EF4444' : isNearLimit ? '#F59E0B' : '#22C55E',
                fontSize: '13px',
                fontWeight: 600,
              }}>
                {percentage.toFixed(0)}%
              </span>
            </div>
          </div>
        </div>

        {/* Status Badge */}
        {(isOverBudget || isNearLimit) && (
          <div style={{
            marginTop: '12px',
            padding: '8px 12px',
            background: isOverBudget ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <span style={{ fontSize: '16px' }}>{statusEmojis.warning}</span>
            <span style={{ 
              color: isOverBudget ? '#EF4444' : '#F59E0B', 
              fontSize: '12px',
              fontWeight: 500,
            }}>
              {isOverBudget 
                ? `Over by ${formatCurrency(Math.max(0, spent - amount))}` 
                : `${formatCurrency(Math.max(0, remaining))} remaining`}
            </span>
          </div>
        )}
      </div>

      {/* Hidden Delete Button */}
      {translateX <= -60 && (
        <button
          onClick={() => {
            onDelete(budget.id);
            setTranslateX(0);
          }}
          style={{
            position: 'absolute',
            right: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            zIndex: 2,
          }}
        />
      )}
    </div>
  );
};

export default function BudgetScreen() {
  const dispatch = useAppDispatch();

  const { items: budgets, alerts, isLoading } = useAppSelector(state => state.budgets);
  const { expenseCategories } = useAppSelector(state => state.categories);
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dispatch(loadBudgets());
    dispatch(loadCategories());
  }, [dispatch]);

  const handleAddBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid positive amount');
      return;
    }

    try {
      await dispatch(addBudget({
        amount: parsedAmount,
        period,
        categoryId: categoryId || null,
        startDate: Date.now(),
        alertThreshold: 80,
      })).unwrap();

      setAmount('');
      setCategoryId('');
      setShowAddForm(false);
      // Refresh budgets to get updated calculations
      dispatch(loadBudgets());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create budget');
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this budget?')) {
      dispatch(deleteBudget(id));
    }
  };

  // Overall stats with proper numeric handling
  const totalBudget = budgets.reduce((sum, b) => sum + ensureNumber(b.amount), 0);
  const totalSpent = budgets.reduce((sum, b) => sum + ensureNumber(b.spent), 0);
  const overallProgress = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
  const totalRemaining = Math.max(0, totalBudget - totalSpent);

  return (
    <div style={{ 
      minHeight: '100vh',
      background: '#0A0A0A',
      paddingBottom: '100px',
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
            }}>Spending Goals</p>
            <h1 style={{ 
              fontSize: '24px', 
              fontWeight: 700, 
              color: '#FFFFFF',
              margin: 0,
            }}>
              Budgets
            </h1>
          </div>
          <button
            onClick={() => {
              setShowAddForm(!showAddForm);
              setError(null);
            }}
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '18px',
              background: showAddForm ? '#2A2A2A' : '#8B0000',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: '28px',
              color: '#FFFFFF',
              boxShadow: !showAddForm ? '0 4px 20px rgba(139, 0, 0, 0.4)' : 'none',
              transition: 'all 0.2s',
            }}
          >
            {showAddForm ? '✕' : actionEmojis.add}
          </button>
        </div>
      </div>

      {/* Overall Progress Card */}
      {budgets.length > 0 && (
        <div style={{
          margin: '0 16px 20px',
          background: '#161616',
          borderRadius: '20px',
          padding: '24px',
          border: '1px solid #2A2A2A',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
          }}>
            <CircularProgress 
              percentage={overallProgress} 
              size={90} 
              strokeWidth={10}
              color={overallProgress > 100 ? '#EF4444' : overallProgress > 80 ? '#F59E0B' : '#8B0000'}
            >
              <div style={{ textAlign: 'center' }}>
                <span style={{
                  fontSize: '11px',
                  color: '#707070',
                  display: 'block',
                  marginBottom: '2px',
                }}>USED</span>
                <span style={{
                  fontSize: '22px',
                  fontWeight: 700,
                  color: '#FFFFFF',
                }}>{Math.round(overallProgress)}%</span>
              </div>
            </CircularProgress>

            <div style={{ flex: 1 }}>
              <h3 style={{
                fontSize: '16px',
                fontWeight: 600,
                color: '#FFFFFF',
                margin: '0 0 12px 0',
              }}>
                Total Budget
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                }}>
                  <span style={{ color: '#707070', fontSize: '13px' }}>Spent</span>
                  <span style={{ color: '#FFFFFF', fontSize: '14px', fontWeight: 600 }}>
                    {formatCurrency(totalSpent)}
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                }}>
                  <span style={{ color: '#707070', fontSize: '13px' }}>Total</span>
                  <span style={{ color: '#8B0000', fontSize: '14px', fontWeight: 600 }}>
                    {formatCurrency(totalBudget)}
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                }}>
                  <span style={{ color: '#707070', fontSize: '13px' }}>Remaining</span>
                  <span style={{ color: '#22C55E', fontSize: '14px', fontWeight: 600 }}>
                    {formatCurrency(totalRemaining)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alerts */}
      {alerts.length > 0 && (
        <div style={{
          margin: '0 16px 20px',
          background: 'rgba(239,68,68,0.1)',
          borderRadius: '16px',
          padding: '16px',
          border: '1px solid rgba(239,68,68,0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'rgba(239,68,68,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
          }}>
            {statusEmojis.warning}
          </div>
          <div>
            <span style={{ 
              color: '#FFFFFF', 
              fontSize: '14px',
              fontWeight: 600,
              display: 'block',
            }}>
              Budget Alert
            </span>
            <span style={{ color: '#EF4444', fontSize: '13px' }}>
              {alerts.length} budget{alerts.length > 1 ? 's are' : ' is'} over 80% spent
            </span>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div style={{
          margin: '0 16px 20px',
          background: 'rgba(239,68,68,0.1)',
          borderRadius: '16px',
          padding: '16px',
          border: '1px solid rgba(239,68,68,0.3)',
          color: '#EF4444',
          fontSize: '14px',
        }}>
          {error}
        </div>
      )}

      {/* Add Budget Form */}
      {showAddForm && (
        <div style={{
          margin: '0 16px 20px',
          background: '#161616',
          borderRadius: '20px',
          padding: '20px',
          border: '1px solid #2A2A2A',
          animation: 'slideDown 0.3s ease',
        }}>
          <h3 style={{ 
            color: '#FFFFFF', 
            margin: '0 0 16px 0',
            fontSize: '17px',
            fontWeight: 600,
          }}>
            Create New Budget
          </h3>
          <form onSubmit={handleAddBudget} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ 
                display: 'block', 
                color: '#707070', 
                fontSize: '12px', 
                fontWeight: 500,
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}>
                Amount
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                height: '56px',
                padding: '0 16px',
                background: '#0A0A0A',
                border: '1px solid #2A2A2A',
                borderRadius: '14px',
              }}>
                <span style={{ fontSize: '18px', marginRight: '8px' }}>{financeEmojis.dollar}</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    color: '#FFFFFF',
                    fontSize: '18px',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ 
                  display: 'block', 
                  color: '#707070', 
                  fontSize: '12px', 
                  fontWeight: 500,
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>
                  Period
                </label>
                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value as 'weekly' | 'monthly' | 'yearly')}
                  style={{
                    width: '100%',
                    height: '56px',
                    padding: '0 14px',
                    background: '#0A0A0A',
                    border: '1px solid #2A2A2A',
                    borderRadius: '14px',
                    color: '#FFFFFF',
                    fontSize: '15px',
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
                <label style={{ 
                  display: 'block', 
                  color: '#707070', 
                  fontSize: '12px', 
                  fontWeight: 500,
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  style={{
                    width: '100%',
                    height: '56px',
                    padding: '0 14px',
                    background: '#0A0A0A',
                    border: '1px solid #2A2A2A',
                    borderRadius: '14px',
                    color: '#FFFFFF',
                    fontSize: '15px',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">📊 All</option>
                  {expenseCategories.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                height: '52px',
                background: '#8B0000',
                border: 'none',
                borderRadius: '14px',
                color: '#FFFFFF',
                fontSize: '15px',
                fontWeight: 600,
                cursor: 'pointer',
                marginTop: '4px',
              }}
            >
              ✨ Create Budget
            </button>
          </form>
        </div>
      )}

      {/* Budgets List */}
      <div style={{ padding: '0 16px' }}>
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '64px 24px' }}>
            <div style={{ 
              fontSize: '48px', 
              marginBottom: '16px',
              animation: 'pulse 1.5s ease-in-out infinite',
            }}>⏳</div>
            <p style={{ color: '#707070', fontSize: '15px' }}>Loading budgets...</p>
          </div>
        ) : budgets.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '64px 24px', 
            background: '#161616',
            borderRadius: '20px',
            border: '1px solid #2A2A2A',
          }}>
            <div style={{ 
              width: '100px',
              height: '100px',
              borderRadius: '30px',
              background: 'linear-gradient(145deg, #1a1a1a, #121212)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
              fontSize: '48px',
            }}>🎯</div>
            <p style={{ 
              color: '#FFFFFF', 
              fontSize: '18px', 
              fontWeight: 600,
              margin: '0 0 8px 0',
            }}>
              No budgets yet
            </p>
            <p style={{ 
              color: '#707070', 
              fontSize: '14px',
              margin: '0 0 24px 0',
              lineHeight: 1.5,
            }}>
              Create your first budget to start tracking your spending goals
            </p>
            <button
              onClick={() => setShowAddForm(true)}
              style={{
                padding: '14px 28px',
                background: '#8B0000',
                borderRadius: '14px',
                color: '#FFFFFF',
                border: 'none',
                fontSize: '15px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Create Budget
            </button>
          </div>
        ) : (
          <div>
            {budgets.map(budget => (
              <SwipeableBudgetCard
                key={budget.id}
                budget={budget}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Swipe Hint */}
      {budgets.length > 0 && (
        <div style={{
          position: 'fixed',
          bottom: '90px',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '10px 18px',
          background: 'rgba(139, 0, 0, 0.9)',
          borderRadius: '20px',
          color: '#FFFFFF',
          fontSize: '12px',
          fontWeight: 500,
          pointerEvents: 'none',
          animation: 'fadeInOut 4s ease-in-out',
        }}>
          ← Swipe left to delete
        </div>
      )}

      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInOut {
          0%, 100% { opacity: 0; transform: translateX(-50%) translateY(10px); }
          20%, 80% { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
