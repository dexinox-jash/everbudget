/**
 * 🤖 AI Insights Slice
 * Redux state for AI-powered spending analysis (Firebase)
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { aiInsightsService } from '@/services/ai';
import { 
  getRecentTransactions, 
  getTransactionsByDateRange,
  getAllBudgets,
  getBalance,
} from '@/database';
import type { AIInsight, CategoryBreakdown } from '@/types';

// Constants
const INSIGHTS_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Helper to get date range for analysis
const getAnalysisDateRange = () => {
  const now = new Date();
  const endDate = now.getTime();
  
  // Get 3 months of data for analysis
  const startDate = new Date(now.getFullYear(), now.getMonth() - 2, 1).getTime();
  
  return { startDate, endDate };
};

// Async Thunks
export const generateInsights = createAsyncThunk(
  'aiInsights/generate',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { 
        auth: { user: { id: string } | null };
        aiInsights: AIInsightsState;
      };
      
      if (!state.auth.user) throw new Error('Not authenticated');
      
      // Check cache - only use cache if we have insights AND they're fresh
      const now = Date.now();
      const cacheAge = state.aiInsights.lastGenerated ? now - state.aiInsights.lastGenerated : Infinity;
      const isCacheValid = cacheAge < INSIGHTS_CACHE_DURATION && state.aiInsights.insights.length > 0;
      
      if (isCacheValid) {
        console.log('[AI Insights] Using cached insights, age:', Math.round(cacheAge / 1000), 's');
        return {
          insights: state.aiInsights.insights,
          fromCache: true,
        };
      }
      
      console.log('[AI Insights] Cache miss or expired, generating fresh insights...');
      
      const userId = state.auth.user.id;
      const { startDate, endDate } = getAnalysisDateRange();
      
      // Fetch all necessary data in parallel with individual error handling
      const [
        recentTransactions,
        allTransactions,
        budgets,
      ] = await Promise.all([
        getRecentTransactions(userId, 100).catch(err => {
          console.warn('[AI Insights] Failed to fetch recent transactions:', err);
          return [];
        }),
        getTransactionsByDateRange(userId, startDate, endDate).catch(err => {
          console.warn('[AI Insights] Failed to fetch transactions by date:', err);
          return [];
        }),
        getAllBudgets(userId).catch(err => {
          console.warn('[AI Insights] Failed to fetch budgets:', err);
          return [];
        }),
      ]);
      
      console.log('[AI Insights] Data fetched:', {
        recentTransactions: recentTransactions.length,
        allTransactions: allTransactions.length,
        budgets: budgets.length,
      });
      
      // Generate comprehensive insights (works even with empty arrays)
      const insights = aiInsightsService.generateInsights(
        recentTransactions,
        budgets,
        allTransactions
      );
      
      console.log('[AI Insights] Generated:', insights.length, 'insights');
      
      return {
        insights,
        fromCache: false,
      };
    } catch (error) {
      console.error('[AI Insights] Unexpected error:', error);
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
      
      const userId = auth.user.id;
      const { startDate, endDate } = getAnalysisDateRange();
      
      // Fetch data in parallel with error handling
      const [allTransactions, budgets, balance] = await Promise.all([
        getTransactionsByDateRange(userId, startDate, endDate).catch(err => {
          console.warn('[AI Summary] Failed to fetch transactions:', err);
          return [];
        }),
        getAllBudgets(userId).catch(err => {
          console.warn('[AI Summary] Failed to fetch budgets:', err);
          return [];
        }),
        getBalance(userId).catch(err => {
          console.warn('[AI Summary] Failed to fetch balance:', err);
          return { income: 0, expense: 0, balance: 0 };
        }),
      ]);
      
      // Calculate category breakdown
      const categoryBreakdown = aiInsightsService.calculateCategoryBreakdown(allTransactions);
      
      // Generate summary
      const summary = aiInsightsService.generateAISummary(
        allTransactions,
        categoryBreakdown,
        balance,
        budgets
      );
      
      return summary;
    } catch (error) {
      console.error('[AI Summary] Unexpected error:', error);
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
      
      const userId = auth.user.id;
      const { startDate, endDate } = getAnalysisDateRange();
      
      const transactions = await getTransactionsByDateRange(userId, startDate, endDate).catch(err => {
        console.warn('[AI Prediction] Failed to fetch transactions:', err);
        return [];
      });
      
      const prediction = aiInsightsService.predictSpending(transactions);
      
      return prediction;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to predict spending');
    }
  }
);

// Force refresh insights (bypass cache)
export const refreshInsights = createAsyncThunk(
  'aiInsights/refresh',
  async (_, { dispatch }) => {
    dispatch(clearInsightsCache());
    const [insightsResult, summaryResult, predictionResult] = await Promise.all([
      dispatch(generateInsights()).unwrap(),
      dispatch(generateAISummary()).unwrap(),
      dispatch(predictSpending()).unwrap(),
    ]);
    return { insightsResult, summaryResult, predictionResult };
  }
);

// State
export interface AIInsightsState {
  insights: AIInsight[];
  summary: {
    totalIncome: number;
    totalExpense: number;
    netSavings: number;
    topSpendingCategories: CategoryBreakdown[];
    recommendations: string[];
    savingsRate: number;
    projectedMonthlySpend: number;
  } | null;
  predictedSpending: number;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  lastGenerated: number | null;
}

const initialState: AIInsightsState = {
  insights: [],
  summary: null,
  predictedSpending: 0,
  isLoading: false,
  isRefreshing: false,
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
      state.lastGenerated = null;
    },
    clearInsightsCache: (state) => {
      state.lastGenerated = null;
    },
    dismissInsight: (state, action: { payload: string }) => {
      state.insights = state.insights.filter(i => i.id !== action.payload);
    },
    dismissInsightsByType: (state, action: { payload: AIInsight['type'] }) => {
      state.insights = state.insights.filter(i => i.type !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Generate Insights
      .addCase(generateInsights.pending, (state) => {
        state.isLoading = state.insights.length === 0;
        state.error = null;
      })
      .addCase(generateInsights.fulfilled, (state, action) => {
        state.isLoading = false;
        if (!action.payload.fromCache) {
          state.insights = action.payload.insights;
          state.lastGenerated = Date.now();
        }
      })
      .addCase(generateInsights.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Generate Summary
      .addCase(generateAISummary.pending, (state) => {
        state.isLoading = state.summary === null;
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
      .addCase(predictSpending.pending, (state) => {
        state.error = null;
      })
      .addCase(predictSpending.fulfilled, (state, action) => {
        state.predictedSpending = action.payload;
      })
      .addCase(predictSpending.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      
      // Refresh (force reload)
      .addCase(refreshInsights.pending, (state) => {
        state.isRefreshing = true;
        state.error = null;
      })
      .addCase(refreshInsights.fulfilled, (state) => {
        state.isRefreshing = false;
        state.lastGenerated = Date.now();
      })
      .addCase(refreshInsights.rejected, (state, action) => {
        state.isRefreshing = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearInsights, clearInsightsCache, dismissInsight, dismissInsightsByType } = aiInsightsSlice.actions;
export default aiInsightsSlice.reducer;

// Selectors
export const selectInsights = (state: { aiInsights: AIInsightsState }) => state.aiInsights.insights;
export const selectInsightsByType = (state: { aiInsights: AIInsightsState }, type: AIInsight['type']) => 
  state.aiInsights.insights.filter(i => i.type === type);
export const selectCriticalInsights = (state: { aiInsights: AIInsightsState }) => 
  state.aiInsights.insights.filter(i => i.severity === 'critical');
export const selectWarningInsights = (state: { aiInsights: AIInsightsState }) => 
  state.aiInsights.insights.filter(i => i.severity === 'warning');
export const selectSummary = (state: { aiInsights: AIInsightsState }) => state.aiInsights.summary;
export const selectPredictedSpending = (state: { aiInsights: AIInsightsState }) => state.aiInsights.predictedSpending;
export const selectInsightsLoading = (state: { aiInsights: AIInsightsState }) => state.aiInsights.isLoading;
export const selectInsightsRefreshing = (state: { aiInsights: AIInsightsState }) => state.aiInsights.isRefreshing;
export const selectInsightsError = (state: { aiInsights: AIInsightsState }) => state.aiInsights.error;
export const selectInsightsLastGenerated = (state: { aiInsights: AIInsightsState }) => state.aiInsights.lastGenerated;
export const selectIsInsightsStale = (state: { aiInsights: AIInsightsState }) => {
  if (!state.aiInsights.lastGenerated) return true;
  return Date.now() - state.aiInsights.lastGenerated > INSIGHTS_CACHE_DURATION;
};
