import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loadTransactions, deleteTransaction, searchTransactions } from '@/store/slices/transactionSlice';
import { useTheme } from '@/theme';
import { formatCurrency, formatDate } from '@/utils/format';
import { actionEmojis } from '@/constants/emojis';

export default function TransactionsScreen() {
  const dispatch = useAppDispatch();
  const { theme } = useTheme();
  const { items: transactions, isLoading } = useAppSelector(state => state.transactions);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch(loadTransactions());
  }, [dispatch]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.trim()) {
      dispatch(searchTransactions(query));
    } else {
      dispatch(loadTransactions());
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      dispatch(deleteTransaction(id));
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ 
        fontSize: '28px', 
        fontWeight: 600, 
        color: theme.colors.text,
        marginBottom: '24px'
      }}>
        📄 Transactions
      </h1>

      {/* Search Bar */}
      <div style={{
        position: 'relative',
        marginBottom: '24px',
      }}>
        <span style={{
          position: 'absolute',
          left: '16px',
          top: '50%',
          transform: 'translateY(-50%)',
          fontSize: '20px',
        }}>{actionEmojis.search}</span>
        <input
          type="text"
          placeholder="Search transactions..."
          value={searchQuery}
          onChange={handleSearch}
          style={{
            width: '100%',
            padding: '14px 16px 14px 48px',
            background: theme.colors.card,
            border: `1px solid ${theme.colors.border}`,
            borderRadius: '12px',
            color: theme.colors.text,
            fontSize: '16px',
            outline: 'none',
          }}
        />
      </div>

      {/* Transactions List */}
      <div style={{
        background: theme.colors.card,
        borderRadius: '16px',
        border: `1px solid ${theme.colors.border}`,
        overflow: 'hidden',
      }}>
        {isLoading ? (
          <div style={{ padding: '48px', textAlign: 'center', color: theme.colors.textMuted }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
            <p>Loading transactions...</p>
          </div>
        ) : transactions.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center', color: theme.colors.textMuted }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
            <p>{searchQuery ? 'No transactions found' : 'No transactions yet'}</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {transactions.map((transaction, index) => {
              const isLast = index === transactions.length - 1;
              
              return (
                <div
                  key={transaction.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 20px',
                    borderBottom: isLast ? 'none' : `1px solid ${theme.colors.border}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      background: transaction.categoryColor || theme.colors.primary,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '28px',
                      flexShrink: 0,
                    }}>
                      {transaction.categoryIcon || '💰'}
                    </div>
                    <div>
                      <div style={{ color: theme.colors.text, fontWeight: 500, fontSize: '16px' }}>
                        {transaction.description || transaction.categoryName || 'Uncategorized'}
                      </div>
                      <div style={{ color: theme.colors.textMuted, fontSize: '13px', marginTop: '4px' }}>
                        {formatDate(transaction.date)} • {transaction.source}
                      </div>
                      {transaction.note && (
                        <div style={{ color: theme.colors.textSecondary, fontSize: '12px', marginTop: '2px' }}>
                          {transaction.note}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ 
                      color: transaction.type === 'income' ? theme.colors.success : theme.colors.error,
                      fontWeight: 600,
                      fontSize: '18px',
                      textAlign: 'right',
                    }}>
                      {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                    </div>
                    <button
                      onClick={() => handleDelete(transaction.id)}
                      style={{
                        padding: '8px',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        borderRadius: '8px',
                        color: theme.colors.textMuted,
                        transition: 'all 0.2s',
                        fontSize: '20px',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = `${theme.colors.error}20`;
                        e.currentTarget.style.color = theme.colors.error;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = theme.colors.textMuted;
                      }}
                    >
                      {actionEmojis.delete}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
