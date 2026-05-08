/**
 * 💸 Transaction Slice (Web)
 * Redux state synced with Firebase
 */

import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { 
  getRecentTransactions, 
  getMonthlyStats, 
  getBalance,
  createTransaction,
  deleteTransaction as deleteTransactionRepo,
  searchTransactions as searchTransactionsRepo,
  type Transaction, 
  type CreateTransactionInput,
  type MonthlyStats 
} from '@/database';

// Type guard to ensure amount is a number
const ensureNumber = (value: unknown): number => {
  if (typeof value === 'number' && !isNaN(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
};

// Async Thunks
export const loadTransactions = createAsyncThunk(
  'transactions/load',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      console.log('[TransactionSlice] loadTransactions called, auth:', auth.user ? 'authenticated' : 'not authenticated');
      
      if (!auth.user) throw new Error('Not authenticated');
      
      console.log('[TransactionSlice] Fetching transactions for user:', auth.user.id);
      const [transactions, stats, balance] = await Promise.all([
        getRecentTransactions(auth.user.id, 50),
        getMonthlyStats(auth.user.id, 6),
        getBalance(auth.user.id),
      ]);
      
      console.log('[TransactionSlice] Loaded:', { 
        transactionsCount: transactions.length, 
        statsCount: stats.length, 
        balance 
      });
      
      return { transactions, stats, balance };
    } catch (error) {
      console.error('[TransactionSlice] loadTransactions error:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to load transactions');
    }
  }
);

export const addTransaction = createAsyncThunk(
  'transactions/add',
  async (input: CreateTransactionInput, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      console.log('[TransactionSlice] addTransaction called, auth:', auth.user ? 'authenticated' : 'not authenticated');
      
      if (!auth.user) throw new Error('Not authenticated');
      
      // Ensure amount is a number before sending to API
      const sanitizedInput = {
        ...input,
        amount: ensureNumber(input.amount),
      };
      
      console.log('[TransactionSlice] Creating transaction with:', sanitizedInput);
      const transaction = await createTransaction(auth.user.id, sanitizedInput);
      console.log('[TransactionSlice] Transaction created:', transaction.id);
      return transaction;
    } catch (error) {
      console.error('[TransactionSlice] addTransaction error:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to add transaction');
    }
  }
);

export const deleteTransaction = createAsyncThunk(
  'transactions/delete',
  async (id: string, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      await deleteTransactionRepo(auth.user.id, id);
      return id;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete transaction');
    }
  }
);

export const searchTransactions = createAsyncThunk(
  'transactions/search',
  async (query: string, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      if (!query.trim()) {
        const transactions = await getRecentTransactions(auth.user.id, 50);
        return transactions;
      }
      return await searchTransactionsRepo(auth.user.id, query);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Search failed');
    }
  }
);

export const refreshMonthlyStats = createAsyncThunk(
  'transactions/refreshStats',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      const stats = await getMonthlyStats(auth.user.id, 6);
      const balance = await getBalance(auth.user.id);
      return { stats, balance };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to refresh stats');
    }
  }
);

// State
interface TransactionState {
  items: Transaction[];
  monthlyStats: MonthlyStats[];
  balance: { income: number; expense: number; balance: number };
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
}

const initialState: TransactionState = {
  items: [],
  monthlyStats: [],
  balance: { income: 0, expense: 0, balance: 0 },
  isLoading: false,
  error: null,
  searchQuery: '',
};

// Slice
const transactionSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    clearTransactionError: (state) => {
      state.error = null;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    clearTransactions: (state) => {
      state.items = [];
      state.balance = { income: 0, expense: 0, balance: 0 };
      state.monthlyStats = [];
    },
  },
  extraReducers: (builder) => {
    // Load transactions
    builder
      .addCase(loadTransactions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadTransactions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.transactions;
        state.monthlyStats = action.payload.stats;
        state.balance = action.payload.balance;
      })
      .addCase(loadTransactions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Add transaction
    builder
      .addCase(addTransaction.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(addTransaction.fulfilled, (state, action) => {
        state.isLoading = false;
        const transaction = action.payload;
        
        // Ensure amount is a number to prevent string concatenation
        const amount = ensureNumber(transaction.amount);
        
        // Add to items list
        state.items.unshift(transaction);
        
        // Update balance with numeric operations only
        if (transaction.type === 'income') {
          state.balance.income = ensureNumber(state.balance.income) + amount;
        } else {
          state.balance.expense = ensureNumber(state.balance.expense) + amount;
        }
        state.balance.balance = ensureNumber(state.balance.income) - ensureNumber(state.balance.expense);
        
        // Refresh monthly stats in background
        // Note: This will be updated by refreshMonthlyStats.fulfilled
      })
      .addCase(addTransaction.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete transaction
    builder
      .addCase(deleteTransaction.fulfilled, (state, action) => {
        const deleted = state.items.find(t => t.id === action.payload);
        state.items = state.items.filter(t => t.id !== action.payload);
        if (deleted) {
          // Ensure amount is a number
          const amount = ensureNumber(deleted.amount);
          
          if (deleted.type === 'income') {
            state.balance.income = ensureNumber(state.balance.income) - amount;
          } else {
            state.balance.expense = ensureNumber(state.balance.expense) - amount;
          }
          state.balance.balance = ensureNumber(state.balance.income) - ensureNumber(state.balance.expense);
        }
      });

    // Search
    builder
      .addCase(searchTransactions.fulfilled, (state, action) => {
        state.items = action.payload;
      });
      
    // Refresh stats
    builder
      .addCase(refreshMonthlyStats.fulfilled, (state, action) => {
        state.monthlyStats = action.payload.stats;
        state.balance = action.payload.balance;
      });
  },
});

export const { clearTransactionError, setSearchQuery, clearTransactions } = transactionSlice.actions;
export default transactionSlice.reducer;
