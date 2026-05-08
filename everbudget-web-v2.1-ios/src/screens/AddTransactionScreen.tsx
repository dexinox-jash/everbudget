import { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addTransaction, loadTransactions } from '@/store/slices/transactionSlice';

import { useNavigate } from 'react-router-dom';
import { actionEmojis, financeEmojis } from '@/constants/emojis';

// Number pad button
const NumPadButton = ({ value, onClick, isWide = false }: { 
  value: string | number; 
  onClick: () => void;
  isWide?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      width: isWide ? 'calc(50% - 8px)' : 'calc(25% - 12px)',
      height: '64px',
      background: '#1E1E1E',
      border: '1px solid #2A2A2A',
      borderRadius: '16px',
      color: '#FFFFFF',
      fontSize: typeof value === 'number' ? '24px' : '20px',
      fontWeight: 600,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.1s',
      WebkitTapHighlightColor: 'transparent',
    }}
    onTouchStart={(e) => {
      e.currentTarget.style.background = '#8B0000';
      e.currentTarget.style.transform = 'scale(0.95)';
    }}
    onTouchEnd={(e) => {
      e.currentTarget.style.background = '#1E1E1E';
      e.currentTarget.style.transform = 'scale(1)';
    }}
  >
    {value}
  </button>
);

export default function AddTransactionScreen() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { expenseCategories, incomeCategories } = useAppSelector(state => state.categories);
  
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCategoryGrid, setShowCategoryGrid] = useState(false);
  const [slideIn, setSlideIn] = useState(false);

  const categories = type === 'income' ? incomeCategories : expenseCategories;

  // Slide-in animation
  useEffect(() => {
    setTimeout(() => setSlideIn(true), 50);
  }, []);

  const handleNumPadPress = (value: string | number) => {
    if (value === '⌫') {
      setAmount(prev => prev.slice(0, -1));
    } else if (value === '.') {
      if (!amount.includes('.')) {
        setAmount(prev => prev + '.');
      }
    } else {
      if (amount.length < 10) {
        setAmount(prev => prev + value);
      }
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    setIsSubmitting(true);

    try {
      await dispatch(addTransaction({
        amount: parseFloat(amount),
        type,
        categoryId: categoryId || '',
        description: description || '',
        note: note || '',
        date: Date.now(),
      })).unwrap();

      setAmount('');
      setDescription('');
      setNote('');
      setCategoryId('');
      
      dispatch(loadTransactions());
      navigate('/');
    } catch (error) {
      alert('Failed to add transaction');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCategory = categories.find(c => c.id === categoryId);

  return (
    <div style={{ 
      minHeight: '100vh',
      background: '#0A0A0A',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Slide-up Container */}
      <div style={{
        flex: 1,
        background: '#161616',
        borderRadius: slideIn ? '24px 24px 0 0' : '0',
        marginTop: slideIn ? '0' : '100vh',
        transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 20px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #2A2A2A',
        }}>
          <button
            onClick={() => navigate('/')}
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '14px',
              background: '#1E1E1E',
              border: '1px solid #2A2A2A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#FFFFFF',
              fontSize: '20px',
            }}
          >
            {actionEmojis.back}
          </button>
          <h1 style={{ 
            fontSize: '18px', 
            fontWeight: 600, 
            color: '#FFFFFF',
            margin: 0,
          }}>
            New Transaction
          </h1>
          <div style={{ width: '44px' }} />
        </div>

        {/* Type Toggle */}
        <div style={{
          padding: '16px 20px',
        }}>
          <div style={{
            display: 'flex',
            background: '#0A0A0A',
            borderRadius: '16px',
            padding: '4px',
            border: '1px solid #2A2A2A',
          }}>
            <button
              type="button"
              onClick={() => {
                setType('expense');
                setCategoryId('');
              }}
              style={{
                flex: 1,
                height: '48px',
                borderRadius: '12px',
                border: 'none',
                background: type === 'expense' ? '#EF4444' : 'transparent',
                color: type === 'expense' ? '#FFFFFF' : '#707070',
                fontSize: '15px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.2s',
              }}
            >
              <span>❤️</span> Expense
            </button>
            <button
              type="button"
              onClick={() => {
                setType('income');
                setCategoryId('');
              }}
              style={{
                flex: 1,
                height: '48px',
                borderRadius: '12px',
                border: 'none',
                background: type === 'income' ? '#22C55E' : 'transparent',
                color: type === 'income' ? '#FFFFFF' : '#707070',
                fontSize: '15px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.2s',
              }}
            >
              <span>💚</span> Income
            </button>
          </div>
        </div>

        {/* Amount Display */}
        <div style={{
          padding: '24px 20px',
          textAlign: 'center',
          borderBottom: '1px solid #2A2A2A',
        }}>
          <div style={{
            fontSize: '14px',
            color: '#707070',
            marginBottom: '8px',
            textTransform: 'uppercase',
            letterSpacing: '1px',
          }}>
            Amount
          </div>
          <div style={{
            fontSize: amount.length > 8 ? '40px' : '56px',
            fontWeight: 700,
            color: type === 'income' ? '#22C55E' : '#EF4444',
            letterSpacing: '-1px',
            minHeight: '70px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
          }}>
            <span style={{ fontSize: '0.6em', opacity: 0.7 }}>{financeEmojis.dollar}</span>
            {amount || '0.00'}
          </div>
        </div>

        {/* Scrollable Form Content */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          padding: '20px',
        }}>
          {/* Category Selector */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              color: '#707070',
              fontSize: '13px',
              fontWeight: 500,
              marginBottom: '12px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Category
            </label>
            
            {/* Selected Category Display */}
            <button
              type="button"
              onClick={() => setShowCategoryGrid(!showCategoryGrid)}
              style={{
                width: '100%',
                height: '56px',
                padding: '0 16px',
                background: '#0A0A0A',
                border: '1px solid #2A2A2A',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                color: '#FFFFFF',
              }}
            >
              <span style={{ fontSize: '24px' }}>
                {selectedCategory ? selectedCategory.icon : '📂'}
              </span>
              <span style={{ 
                flex: 1, 
                textAlign: 'left',
                fontSize: '16px',
                color: selectedCategory ? '#FFFFFF' : '#707070',
              }}>
                {selectedCategory ? selectedCategory.name : 'Select a category'}
              </span>
              <span style={{ 
                fontSize: '12px',
                transform: showCategoryGrid ? 'rotate(180deg)' : 'rotate(0)',
                transition: 'transform 0.2s',
              }}>▼</span>
            </button>

            {/* Category Grid */}
            {showCategoryGrid && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '10px',
                marginTop: '12px',
                padding: '12px',
                background: '#0A0A0A',
                borderRadius: '16px',
                border: '1px solid #2A2A2A',
                animation: 'fadeIn 0.2s ease',
              }}>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setCategoryId(cat.id);
                      setShowCategoryGrid(false);
                    }}
                    style={{
                      aspectRatio: '1',
                      borderRadius: '14px',
                      background: categoryId === cat.id ? '#8B0000' : '#1E1E1E',
                      border: `1px solid ${categoryId === cat.id ? '#8B0000' : '#2A2A2A'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                  >
                    <span style={{ fontSize: '24px' }}>{cat.icon}</span>
                    <span style={{
                      fontSize: '10px',
                      color: categoryId === cat.id ? '#FFFFFF' : '#B0B0B0',
                      fontWeight: 500,
                    }}>
                      {cat.name.slice(0, 6)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description Input */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              color: '#707070',
              fontSize: '13px',
              fontWeight: 500,
              marginBottom: '12px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Description
            </label>
            <input
              type="text"
              placeholder="e.g., Grocery shopping"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{
                width: '100%',
                height: '56px',
                padding: '0 18px',
                background: '#0A0A0A',
                border: '1px solid #2A2A2A',
                borderRadius: '16px',
                color: '#FFFFFF',
                fontSize: '16px',
                outline: 'none',
              }}
            />
          </div>

          {/* Note Input */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              color: '#707070',
              fontSize: '13px',
              fontWeight: 500,
              marginBottom: '12px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Note (optional)
            </label>
            <input
              type="text"
              placeholder="Add any additional details..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={{
                width: '100%',
                height: '56px',
                padding: '0 18px',
                background: '#0A0A0A',
                border: '1px solid #2A2A2A',
                borderRadius: '16px',
                color: '#FFFFFF',
                fontSize: '16px',
                outline: 'none',
              }}
            />
          </div>

          {/* Submit Button */}
          <button
            onClick={() => handleSubmit()}
            disabled={isSubmitting || !amount}
            style={{
              width: '100%',
              height: '56px',
              background: !amount ? '#2A2A2A' : '#8B0000',
              border: 'none',
              borderRadius: '16px',
              color: '#FFFFFF',
              fontSize: '16px',
              fontWeight: 600,
              cursor: !amount ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              marginBottom: '20px',
              boxShadow: !amount ? 'none' : '0 4px 20px rgba(139, 0, 0, 0.4)',
              transition: 'all 0.2s',
            }}
          >
            {isSubmitting ? (
              <span style={{ animation: 'spin 1s linear infinite' }}>⏳</span>
            ) : (
              <span style={{ fontSize: '20px' }}>{actionEmojis.add}</span>
            )}
            {isSubmitting ? 'Adding...' : 'Add Transaction'}
          </button>
        </div>

        {/* Number Pad */}
        <div style={{
          padding: '12px 16px 24px',
          background: '#0A0A0A',
          borderTop: '1px solid #2A2A2A',
        }}>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            justifyContent: 'center',
          }}>
            {[1, 2, 3].map((num) => (
              <NumPadButton key={num} value={num} onClick={() => handleNumPadPress(num)} />
            ))}
            <NumPadButton value="⌫" onClick={() => handleNumPadPress('⌫')} />
            
            {[4, 5, 6].map((num) => (
              <NumPadButton key={num} value={num} onClick={() => handleNumPadPress(num)} />
            ))}
            <button
              type="button"
              onClick={() => handleSubmit()}
              style={{
                width: 'calc(25% - 12px)',
                height: '64px',
                background: '#8B0000',
                border: 'none',
                borderRadius: '16px',
                color: '#FFFFFF',
                fontSize: '20px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ✓
            </button>
            
            {[7, 8, 9].map((num) => (
              <NumPadButton key={num} value={num} onClick={() => handleNumPadPress(num)} />
            ))}
            <NumPadButton value="." onClick={() => handleNumPadPress('.')} />
            
            <NumPadButton value={0} onClick={() => handleNumPadPress(0)} isWide />
            <NumPadButton value="00" onClick={() => handleNumPadPress('00')} isWide />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
