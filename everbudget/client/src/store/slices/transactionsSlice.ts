/**
 * Transactions Slice
 * Manages transaction data, filtering, and operations
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { Transaction } from '../../types';

interface TransactionFilters {
  dateRange?: { start: string; end: string };
  categories?: string[];
  searchQuery?: string;
  minAmount?: number;
  maxAmount?: number;
}

interface TransactionsState {
  items: Transaction[];
  filteredItems: Transaction[];
  selectedTransaction: Transaction | null;
  filters: TransactionFilters;
  isLoading: boolean;
  error: string | null;
  totalCount: number;
}

const initialState: TransactionsState = {
  items: [],
  filteredItems: [],
  selectedTransaction: null,
  filters: {},
  isLoading: false,
  error: null,
  totalCount: 0,
};

// Async thunks
export const fetchTransactions = createAsyncThunk(
  'transactions/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/transactions', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (!response.ok) throw new Error('Failed to fetch transactions');
      return await response.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const createTransaction = createAsyncThunk(
  'transactions/create',
  async (transactionData: Partial<Transaction>, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(transactionData),
      });
      
      if (!response.ok) throw new Error('Failed to create transaction');
      return await response.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    setTransactions: (state, action: PayloadAction<Transaction[]>) => {
      state.items = action.payload;
      state.filteredItems = action.payload;
      state.totalCount = action.payload.length;
    },
    addTransaction: (state, action: PayloadAction<Transaction>) => {
      state.items.unshift(action.payload);
      state.filteredItems.unshift(action.payload);
      state.totalCount += 1;
    },
    updateTransaction: (state, action: PayloadAction<{ id: string; data: Partial<Transaction> }>) => {
      const index = state.items.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...action.payload.data };
      }
    },
    deleteTransaction: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((t) => t.id !== action.payload);
      state.filteredItems = state.filteredItems.filter((t) => t.id !== action.payload);
      state.totalCount -= 1;
    },
    setFilters: (state, action: PayloadAction<TransactionFilters>) => {
      state.filters = { ...state.filters, ...action.payload };
      
      // Apply filters
      state.filteredItems = state.items.filter((transaction) => {
        const { dateRange, categories, searchQuery, minAmount, maxAmount } = state.filters;
        
        if (dateRange) {
          const txDate = new Date(transaction.date);
          if (txDate < new Date(dateRange.start) || txDate > new Date(dateRange.end)) {
            return false;
          }
        }
        
        if (categories?.length && !categories.includes(transaction.categoryId)) {
          return false;
        }
        
        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          const matches = 
            transaction.merchant.toLowerCase().includes(query) ||
            transaction.notes?.toLowerCase().includes(query) ||
            transaction.tags.some((tag: string) => tag.toLowerCase().includes(query));
          if (!matches) return false;
        }
        
        const absAmount = Math.abs(transaction.amount);
        if (minAmount && absAmount < minAmount) return false;
        if (maxAmount && absAmount > maxAmount) return false;
        
        return true;
      });
    },
    selectTransaction: (state, action: PayloadAction<Transaction | null>) => {
      state.selectedTransaction = action.payload;
    },
    clearFilters: (state) => {
      state.filters = {};
      state.filteredItems = state.items;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.data;
        state.filteredItems = action.payload.data;
        state.totalCount = action.payload.data.length;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createTransaction.fulfilled, (state, action) => {
        state.items.unshift(action.payload.data);
        state.filteredItems.unshift(action.payload.data);
        state.totalCount += 1;
      });
  },
});

export const {
  setTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  setFilters,
  selectTransaction,
  clearFilters,
} = transactionsSlice.actions;

export default transactionsSlice.reducer;
