import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addTransaction, loadTransactions } from '@/store/slices/transactionSlice';
import { useTheme } from '@/theme';
import { useNavigate } from 'react-router-dom';
import { actionEmojis, financeEmojis } from '@/constants/emojis';

export default function AddTransactionScreen() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { expenseCategories, incomeCategories } = useAppSelector(state => state.categories);
  
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = type === 'income' ? incomeCategories : expenseCategories;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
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

      // Reset form
      setAmount('');
      setDescription('');
      setNote('');
      setCategoryId('');
      
      // Refresh and navigate
      dispatch(loadTransactions());
      navigate('/');
    } catch (error) {
      alert('Failed to add transaction');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '600px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '10px',
            background: theme.colors.card,
            border: `1px solid ${theme.colors.border}`,
            borderRadius: '10px',
            cursor: 'pointer',
            color: theme.colors.text,
            fontSize: '20px',
          }}
        >
          {actionEmojis.back}
        </button>
        <h1 style={{ fontSize: '24px', fontWeight: 600, color: theme.colors.text }}>
          {actionEmojis.add} Add Transaction
        </h1>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Type Toggle */}
        <div style={{
          display: 'flex',
          background: theme.colors.card,
          borderRadius: '12px',
          padding: '4px',
          border: `1px solid ${theme.colors.border}`,
        }}>
          <button
            type="button"
            onClick={() => setType('expense')}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '8px',
              border: 'none',
              background: type === 'expense' ? theme.colors.error : 'transparent',
              color: type === 'expense' ? '#fff' : theme.colors.textSecondary,
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <span style={{ fontSize: '20px' }}>❤️</span> Expense
          </button>
          <button
            type="button"
            onClick={() => setType('income')}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '8px',
              border: 'none',
              background: type === 'income' ? theme.colors.success : 'transparent',
              color: type === 'income' ? '#fff' : theme.colors.textSecondary,
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <span style={{ fontSize: '20px' }}>💚</span> Income
          </button>
        </div>

        {/* Amount */}
        <div>
          <label style={{ display: 'block', color: theme.colors.textSecondary, fontSize: '14px', marginBottom: '8px' }}>
            Amount 💵
          </label>
          <div style={{ position: 'relative' }}>
            <span style={{
              position: 'absolute',
              left: '16px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: theme.colors.textMuted,
              fontSize: '20px',
            }}>{financeEmojis.dollar}</span>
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
                padding: '16px 16px 16px 44px',
                background: theme.colors.card,
                border: `1px solid ${theme.colors.border}`,
                borderRadius: '12px',
                color: theme.colors.text,
                fontSize: '24px',
                fontWeight: 600,
                outline: 'none',
              }}
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label style={{ display: 'block', color: theme.colors.textSecondary, fontSize: '14px', marginBottom: '8px' }}>
            Category 🏷️
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            style={{
              width: '100%',
              padding: '16px',
              background: theme.colors.card,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: '12px',
              color: theme.colors.text,
              fontSize: '16px',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="">📂 Select a category</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label style={{ display: 'block', color: theme.colors.textSecondary, fontSize: '14px', marginBottom: '8px' }}>
            Description 📝
          </label>
          <input
            type="text"
            placeholder="e.g., Grocery shopping"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{
              width: '100%',
              padding: '16px',
              background: theme.colors.card,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: '12px',
              color: theme.colors.text,
              fontSize: '16px',
              outline: 'none',
            }}
          />
        </div>

        {/* Note */}
        <div>
          <label style={{ display: 'block', color: theme.colors.textSecondary, fontSize: '14px', marginBottom: '8px' }}>
            Note 📎 (optional)
          </label>
          <textarea
            placeholder="Add any additional details..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            style={{
              width: '100%',
              padding: '16px',
              background: theme.colors.card,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: '12px',
              color: theme.colors.text,
              fontSize: '16px',
              outline: 'none',
              resize: 'vertical',
              fontFamily: 'inherit',
            }}
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            padding: '18px',
            background: theme.colors.primary,
            border: 'none',
            borderRadius: '12px',
            color: '#fff',
            fontSize: '16px',
            fontWeight: 600,
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
            opacity: isSubmitting ? 0.7 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginTop: '12px',
          }}
        >
          <span style={{ fontSize: '20px' }}>{actionEmojis.add}</span>
          {isSubmitting ? 'Adding...' : 'Add Transaction'}
        </button>
      </form>
    </div>
  );
}
