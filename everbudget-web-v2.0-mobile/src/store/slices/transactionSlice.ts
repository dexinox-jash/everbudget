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

// Async Thunks
export const loadTransactions = createAsyncThunk(
  'transactions/load',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      const [transactions, stats, balance] = await Promise.all([
        getRecentTransactions(auth.user.id, 50),
        getMonthlyStats(auth.user.id, 6),
        getBalance(auth.user.id),
      ]);
      return { transactions, stats, balance };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to load transactions');
    }
  }
);

export const addTransaction = createAsyncThunk(
  'transactions/add',
  async (input: CreateTransactionInput, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      const transaction = await createTransaction(auth.user.id, input);
      return transaction;
    } catch (error) {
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
        state.items.unshift(action.payload);
        if (action.payload.type === 'income') {
          state.balance.income += action.payload.amount;
        } else {
          state.balance.expense += action.payload.amount;
        }
        state.balance.balance = state.balance.income - state.balance.expense;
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
          if (deleted.type === 'income') {
            state.balance.income -= deleted.amount;
          } else {
            state.balance.expense -= deleted.amount;
          }
          state.balance.balance = state.balance.income - state.balance.expense;
        }
      });

    // Search
    builder
      .addCase(searchTransactions.fulfilled, (state, action) => {
        state.items = action.payload;
      });
  },
});

export const { clearTransactionError, setSearchQuery, clearTransactions } = transactionSlice.actions;
export default transactionSlice.reducer;
