import { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addTransaction, loadTransactions } from '@/store/slices/transactionSlice';
import { loadCategories } from '@/store/slices/categorySlice';

import { useNavigate } from 'react-router-dom';
import { actionEmojis, financeEmojis } from '@/constants/emojis';

export default function AddTransactionScreen() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { expenseCategories, incomeCategories, isLoading: categoriesLoading } = useAppSelector(state => state.categories);
  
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

  // Load categories on mount
  useEffect(() => {
    dispatch(loadCategories());
  }, [dispatch]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow numbers and one decimal point
    if (/^\d*\.?\d{0,2}$/.test(value)) {
      setAmount(value);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    if (!categoryId) {
      alert('Please select a category');
      return;
    }

    setIsSubmitting(true);

    try {
      const transactionData = {
        amount: parseFloat(amount),
        type,
        categoryId: categoryId,
        description: description.trim() || selectedCategory?.name || 'Transaction',
        note: note.trim() || undefined,
        date: Date.now(),
      };
      
      await dispatch(addTransaction(transactionData)).unwrap();
      await dispatch(loadTransactions()).unwrap();
      
      // Reset form
      setAmount('');
      setDescription('');
      setNote('');
      setCategoryId('');
      
      // Navigate back to dashboard
      navigate('/');
    } catch (error: any) {
      console.error('Failed to add transaction:', error);
      const errorMsg = error?.message || 'Unknown error';
      if (errorMsg.includes('permission-denied') || errorMsg.includes('Missing or insufficient permissions')) {
        alert('Permission denied. Please contact support to update Firebase security rules.');
      } else {
        alert('Failed to add transaction: ' + errorMsg);
      }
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

        {/* Scrollable Form Content */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          padding: '20px',
        }}>
          {/* Type Toggle */}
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
              Transaction Type
            </label>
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

          {/* Amount Input */}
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
              Amount
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '0 18px',
              height: '56px',
              background: '#0A0A0A',
              border: '1px solid #2A2A2A',
              borderRadius: '16px',
            }}>
              <span style={{ fontSize: '20px', color: type === 'income' ? '#22C55E' : '#EF4444' }}>
                {financeEmojis.dollar}
              </span>
              <input
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={handleAmountChange}
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  color: type === 'income' ? '#22C55E' : '#EF4444',
                  fontSize: '24px',
                  fontWeight: 700,
                  outline: 'none',
                }}
              />
            </div>
          </div>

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
                {categoriesLoading ? (
                  <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px', color: '#707070' }}>
                    Loading categories...
                  </div>
                ) : categories.length === 0 ? (
                  <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px', color: '#707070' }}>
                    No categories found. Please create categories first.
                  </div>
                ) : categories.map((cat) => (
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
            disabled={isSubmitting || !amount || !categoryId}
            style={{
              width: '100%',
              height: '56px',
              background: !amount || !categoryId ? '#2A2A2A' : '#8B0000',
              border: 'none',
              borderRadius: '16px',
              color: '#FFFFFF',
              fontSize: '16px',
              fontWeight: 600,
              cursor: !amount || !categoryId ? 'not-allowed' : 'pointer',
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
            {isSubmitting ? 'Adding...' : !amount ? 'Enter amount' : !categoryId ? 'Select category' : 'Add Transaction'}
          </button>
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
