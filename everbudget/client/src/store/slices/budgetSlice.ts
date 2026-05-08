/**
 * Budget Slice
 * Manages budget data and category spending
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { Budget, Category } from '../../types';

interface BudgetState {
  budgets: Budget[];
  activeBudget: Budget | null;
  categories: Category[];
  isLoading: boolean;
  error: string | null;
}

const initialState: BudgetState = {
  budgets: [],
  activeBudget: null,
  categories: [],
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchBudgets = createAsyncThunk(
  'budget/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/budgets', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!response.ok) throw new Error('Failed to fetch budgets');
      return await response.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'budget/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/categories', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!response.ok) throw new Error('Failed to fetch categories');
      return await response.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

const budgetSlice = createSlice({
  name: 'budget',
  initialState,
  reducers: {
    setBudgets: (state, action: PayloadAction<Budget[]>) => {
      state.budgets = action.payload;
      state.activeBudget = action.payload.find((b) => b.isActive) || action.payload[0] || null;
    },
    setActiveBudget: (state, action: PayloadAction<string>) => {
      state.activeBudget = state.budgets.find((b) => b.id === action.payload) || null;
    },
    updateBudgetSpent: (state, action: PayloadAction<{ budgetId: string; amount: number }>) => {
      const budget = state.budgets.find((b) => b.id === action.payload.budgetId);
      if (budget) {
        budget.spent += action.payload.amount;
      }
      if (state.activeBudget?.id === action.payload.budgetId) {
        state.activeBudget.spent += action.payload.amount;
      }
    },
    setCategories: (state, action: PayloadAction<Category[]>) => {
      state.categories = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBudgets.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchBudgets.fulfilled, (state, action) => {
        state.isLoading = false;
        state.budgets = action.payload.data;
        state.activeBudget = action.payload.data.find((b: Budget) => b.isActive) || action.payload.data[0] || null;
      })
      .addCase(fetchBudgets.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload.data;
      });
  },
});

export const { setBudgets, setActiveBudget, updateBudgetSpent, setCategories } = budgetSlice.actions;

export default budgetSlice.reducer;
