/**
 * 🎯 Budget Slice (Web)
 * Redux state synced with Firebase
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { 
  getAllBudgets, 
  createBudget, 
  deleteBudget as deleteBudgetRepo,
  type Budget, 
  type CreateBudgetInput 
} from '@/database';

// Async Thunks
export const loadBudgets = createAsyncThunk(
  'budgets/load',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      const budgets = await getAllBudgets(auth.user.id);
      // Note: Firebase implementation may not have getBudgetAlerts - using empty array for alerts
      return { budgets, alerts: [] as Budget[] };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to load budgets');
    }
  }
);

export const addBudget = createAsyncThunk(
  'budgets/add',
  async (input: CreateBudgetInput, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      const budget = await createBudget(auth.user.id, input);
      return budget;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to create budget');
    }
  }
);

export const deleteBudget = createAsyncThunk(
  'budgets/delete',
  async (id: string, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      await deleteBudgetRepo(auth.user.id, id);
      return id;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete budget');
    }
  }
);

// State
interface BudgetState {
  items: Budget[];
  alerts: Budget[];
  isLoading: boolean;
  error: string | null;
}

const initialState: BudgetState = {
  items: [],
  alerts: [],
  isLoading: false,
  error: null,
};

// Slice
const budgetSlice = createSlice({
  name: 'budgets',
  initialState,
  reducers: {
    clearBudgetError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Load Budgets
      .addCase(loadBudgets.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadBudgets.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.budgets;
        state.alerts = action.payload.alerts;
      })
      .addCase(loadBudgets.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Add Budget
      .addCase(addBudget.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      // Delete Budget
      .addCase(deleteBudget.fulfilled, (state, action) => {
        state.items = state.items.filter(b => b.id !== action.payload);
        state.alerts = state.alerts.filter(b => b.id !== action.payload);
      });
  },
});

export const { clearBudgetError } = budgetSlice.actions;
export default budgetSlice.reducer;

// Selectors
export const selectBudgets = (state: { budgets: BudgetState }) => state.budgets.items;
export const selectBudgetAlerts = (state: { budgets: BudgetState }) => state.budgets.alerts;
export const selectBudgetLoading = (state: { budgets: BudgetState }) => state.budgets.isLoading;
export const selectBudgetError = (state: { budgets: BudgetState }) => state.budgets.error;
