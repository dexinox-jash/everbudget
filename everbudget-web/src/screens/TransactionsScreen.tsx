import { useEffect, useState, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loadTransactions, deleteTransaction, searchTransactions } from '@/store/slices/transactionSlice';


import { formatCurrency, formatDate } from '@/utils/format';
import { actionEmojis } from '@/constants/emojis';
import { Link } from 'react-router-dom';

// Swipeable Transaction Item
interface SwipeableTransactionItemProps {
  transaction: any;
  onDelete: (id: string) => void;
}

const SwipeableTransactionItem = ({ transaction, onDelete }: SwipeableTransactionItemProps) => {
  const [translateX, setTranslateX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(0);
  const currentX = useRef(0);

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
    
    // Limit swipe to left only (for delete)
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
    <div style={{ position: 'relative', marginBottom: '10px' }}>
      {/* Delete Background */}
      <div style={{
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        width: '80px',
        background: '#EF4444',
        borderRadius: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 0,
      }}>
        <span style={{ fontSize: '24px', color: '#FFFFFF' }}>{actionEmojis.delete}</span>
      </div>

      {/* Transaction Item */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleTouchStart}
        onMouseMove={handleTouchMove}
        onMouseUp={handleTouchEnd}
        onMouseLeave={handleTouchEnd}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px',
          background: '#161616',
          borderRadius: '16px',
          border: '1px solid #2A2A2A',
          transform: `translateX(${translateX}px)`,
          transition: isDragging ? 'none' : 'transform 0.3s ease',
          cursor: 'grab',
          position: 'relative',
          zIndex: 1,
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
          <div style={{
            width: '50px',
            height: '50px',
            borderRadius: '14px',
            background: transaction.categoryColor || '#8B0000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px',
            flexShrink: 0,
          }}>
            {transaction.categoryIcon || '💰'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ 
              color: '#FFFFFF', 
              fontWeight: 600, 
              fontSize: '15px',
              marginBottom: '3px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              {transaction.description || transaction.categoryName || 'Uncategorized'}
            </div>
            <div style={{ color: '#707070', fontSize: '13px' }}>
              {formatDate(transaction.date)} • {transaction.source}
            </div>
            {transaction.note && (
              <div style={{ 
                color: '#505050', 
                fontSize: '12px', 
                marginTop: '3px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                {transaction.note}
              </div>
            )}
          </div>
        </div>
        
        <div style={{ 
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexShrink: 0,
        }}>
          <div style={{ 
            color: transaction.type === 'income' ? '#22C55E' : '#EF4444',
            fontWeight: 700,
            fontSize: '16px',
          }}>
            {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
          </div>
          {/* Swipe Indicator */}
          <div style={{
            width: '4px',
            height: '30px',
            borderRadius: '2px',
            background: '#2A2A2A',
          }} />
        </div>
      </div>

      {/* Hidden Delete Button */}
      {translateX <= -60 && (
        <button
          onClick={() => {
            onDelete(transaction.id);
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

export default function TransactionsScreen() {
  const dispatch = useAppDispatch();
  

  const { items: transactions, isLoading } = useAppSelector(state => state.transactions);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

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
    if (window.confirm('Delete this transaction?')) {
      dispatch(deleteTransaction(id));
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await dispatch(loadTransactions());
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Group transactions by date
  const groupedTransactions = transactions.reduce((groups: any, transaction) => {
    const date = new Date(transaction.date).toLocaleDateString(undefined, {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(transaction);
    return groups;
  }, {});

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
        position: 'sticky',
        top: 0,
        zIndex: 10,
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
            }}>Your Money</p>
            <h1 style={{ 
              fontSize: '24px', 
              fontWeight: 700, 
              color: '#FFFFFF',
              margin: 0,
            }}>
              Transactions
            </h1>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setShowSearch(!showSearch)}
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '16px',
                background: showSearch ? '#8B0000' : '#161616',
                border: '1px solid #2A2A2A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '20px',
                transition: 'all 0.2s',
              }}
            >
              {actionEmojis.search}
            </button>
            <Link
              to="/transactions/add"
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '16px',
                background: '#8B0000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                fontSize: '24px',
                boxShadow: '0 4px 16px rgba(139, 0, 0, 0.3)',
              }}
            >
              {actionEmojis.add}
            </Link>
          </div>
        </div>
      </div>

      {/* Pull to Refresh Area */}
      <div 
        onClick={handleRefresh}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '12px 16px',
          gap: '8px',
          color: '#707070',
          fontSize: '13px',
          cursor: 'pointer',
        }}
      >
        <span style={{ 
          fontSize: '16px',
          display: 'inline-block',
          animation: isRefreshing ? 'spin 1s linear infinite' : 'none',
        }}>↻</span>
        Pull to refresh
      </div>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Floating Search Bar */}
      {showSearch && (
        <div style={{
          position: 'sticky',
          top: '85px',
          zIndex: 9,
          padding: '0 16px 16px',
          background: 'linear-gradient(180deg, #0A0A0A 0%, rgba(10,10,10,0.95) 100%)',
          animation: 'slideDown 0.3s ease',
        }}>
          <div style={{
            position: 'relative',
          }}>
            <span style={{
              position: 'absolute',
              left: '18px',
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: '18px',
            }}>{actionEmojis.search}</span>
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchQuery}
              onChange={handleSearch}
              autoFocus
              style={{
                width: '100%',
                padding: '16px 16px 16px 52px',
                background: '#161616',
                border: '1px solid #2A2A2A',
                borderRadius: '16px',
                color: '#FFFFFF',
                fontSize: '16px',
                outline: 'none',
              }}
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  dispatch(loadTransactions());
                }}
                style={{
                  position: 'absolute',
                  right: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#707070',
                  fontSize: '18px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            )}
          </div>
        </div>
      )}
      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Transactions List */}
      <div style={{ padding: '0 16px' }}>
        {isLoading ? (
          <div style={{ 
            padding: '64px 24px', 
            textAlign: 'center', 
          }}>
            <div style={{ 
              fontSize: '48px', 
              marginBottom: '16px',
              animation: 'pulse 1.5s ease-in-out infinite',
            }}>⏳</div>
            <p style={{ color: '#707070', fontSize: '15px' }}>Loading transactions...</p>
          </div>
        ) : transactions.length === 0 ? (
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
            }}>📭</div>
            <p style={{ 
              color: '#FFFFFF', 
              fontSize: '18px', 
              fontWeight: 600,
              margin: '0 0 8px 0',
            }}>
              {searchQuery ? 'No matches found' : 'No transactions yet'}
            </p>
            <p style={{ 
              color: '#707070', 
              fontSize: '14px',
              margin: '0 0 24px 0',
              lineHeight: 1.5,
            }}>
              {searchQuery 
                ? 'Try a different search term' 
                : 'Start tracking your expenses by adding your first transaction'}
            </p>
            {!searchQuery && (
              <Link
                to="/transactions/add"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '14px 28px',
                  background: '#8B0000',
                  borderRadius: '14px',
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  fontSize: '15px',
                  fontWeight: 600,
                }}
              >
                <span>{actionEmojis.add}</span>
                Add Transaction
              </Link>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {Object.entries(groupedTransactions).map(([date, items]: [string, any]) => (
              <div key={date} style={{ marginBottom: '24px' }}>
                {/* Date Header */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '12px',
                  padding: '0 4px',
                }}>
                  <span style={{ 
                    fontSize: '13px', 
                    fontWeight: 600,
                    color: '#8B0000',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}>
                    {date === new Date().toLocaleDateString(undefined, {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    }) ? 'Today' : date}
                  </span>
                  <div style={{
                    flex: 1,
                    height: '1px',
                    background: '#2A2A2A',
                  }} />
                </div>

                {/* Transactions for this date */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {(items as any[]).map((transaction) => (
                    <SwipeableTransactionItem
                      key={transaction.id}
                      transaction={transaction}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Swipe Hint */}
      {transactions.length > 0 && !searchQuery && (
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
