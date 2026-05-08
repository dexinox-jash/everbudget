/**
 * 🤖 AI Insights Slice
 * Redux state for AI-powered spending analysis (Firebase)
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { aiInsightsService } from '@/services/ai';
import { getRecentTransactions } from '@/database';
import type { SpendingInsight, AISummary } from '@/types';

// Async Thunks
export const generateInsights = createAsyncThunk(
  'aiInsights/generate',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      // Note: getSpendingByCategory not available in Firebase exports
      // Using getRecentTransactions for insights generation
      const transactions = await getRecentTransactions(auth.user.id, 100);
      
      // Calculate category breakdown from transactions
      const categoryMap = new Map();
      transactions.forEach(t => {
        if (t.type === 'expense') {
          const key = t.categoryId || 'uncategorized';
          const existing = categoryMap.get(key) || { 
            categoryId: key, 
            categoryName: t.categoryName || 'Uncategorized',
            categoryColor: t.categoryColor || '#999',
            categoryIcon: t.categoryIcon || 'help-circle',
            amount: 0, 
            count: 0 
          };
          existing.amount += t.amount;
          existing.count += 1;
          categoryMap.set(key, existing);
        }
      });
      
      const totalSpent = Array.from(categoryMap.values()).reduce((sum, c) => sum + c.amount, 0);
      const breakdown = Array.from(categoryMap.values()).map(c => ({
        ...c,
        percentage: totalSpent > 0 ? (c.amount / totalSpent) * 100 : 0,
      }));
      
      const insights = aiInsightsService.generateInsights(transactions, breakdown);
      return insights;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to generate insights');
    }
  }
);

export const generateAISummary = createAsyncThunk(
  'aiInsights/summary',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      // Note: getAll and getSpendingByCategory not available in Firebase exports
      // Using getRecentTransactions with larger limit
      const transactions = await getRecentTransactions(auth.user.id, 500);
      
      // Calculate category breakdown and balance from transactions
      const categoryMap = new Map();
      let income = 0;
      let expense = 0;
      
      transactions.forEach(t => {
        if (t.type === 'income') {
          income += t.amount;
        } else {
          expense += t.amount;
          const key = t.categoryId || 'uncategorized';
          const existing = categoryMap.get(key) || { 
            categoryId: key, 
            categoryName: t.categoryName || 'Uncategorized',
            categoryColor: t.categoryColor || '#999',
            categoryIcon: t.categoryIcon || 'help-circle',
            amount: 0, 
            count: 0 
          };
          existing.amount += t.amount;
          existing.count += 1;
          categoryMap.set(key, existing);
        }
      });
      
      const totalSpent = Array.from(categoryMap.values()).reduce((sum, c) => sum + c.amount, 0);
      const breakdown = Array.from(categoryMap.values()).map(c => ({
        ...c,
        percentage: totalSpent > 0 ? (c.amount / totalSpent) * 100 : 0,
      }));
      
      const balance = { income, expense, balance: income - expense };
      const summary = aiInsightsService.generateAISummary(transactions, breakdown, balance);
      return summary;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to generate summary');
    }
  }
);

export const predictSpending = createAsyncThunk(
  'aiInsights/predict',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      // Note: getAll not available in Firebase exports, using getRecentTransactions
      const transactions = await getRecentTransactions(auth.user.id, 500);
      const prediction = aiInsightsService.predictSpending(transactions);
      return prediction;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to predict spending');
    }
  }
);

// State
interface AIInsightsState {
  insights: SpendingInsight[];
  summary: AISummary | null;
  predictedSpending: number;
  isLoading: boolean;
  error: string | null;
  lastGenerated: number | null;
}

const initialState: AIInsightsState = {
  insights: [],
  summary: null,
  predictedSpending: 0,
  isLoading: false,
  error: null,
  lastGenerated: null,
};

// Slice
const aiInsightsSlice = createSlice({
  name: 'aiInsights',
  initialState,
  reducers: {
    clearInsights: (state) => {
      state.insights = [];
      state.summary = null;
    },
    dismissInsight: (state, action) => {
      state.insights = state.insights.filter(i => i.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Generate Insights
      .addCase(generateInsights.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(generateInsights.fulfilled, (state, action) => {
        state.isLoading = false;
        state.insights = action.payload;
        state.lastGenerated = Date.now();
      })
      .addCase(generateInsights.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Generate Summary
      .addCase(generateAISummary.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(generateAISummary.fulfilled, (state, action) => {
        state.isLoading = false;
        state.summary = action.payload;
      })
      .addCase(generateAISummary.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Predict Spending
      .addCase(predictSpending.fulfilled, (state, action) => {
        state.predictedSpending = action.payload;
      });
  },
});

export const { clearInsights, dismissInsight } = aiInsightsSlice.actions;
export default aiInsightsSlice.reducer;

// Selectors
export const selectInsights = (state: { aiInsights: AIInsightsState }) => state.aiInsights.insights;
export const selectSummary = (state: { aiInsights: AIInsightsState }) => state.aiInsights.summary;
export const selectPredictedSpending = (state: { aiInsights: AIInsightsState }) => state.aiInsights.predictedSpending;
export const selectInsightsLoading = (state: { aiInsights: AIInsightsState }) => state.aiInsights.isLoading;
