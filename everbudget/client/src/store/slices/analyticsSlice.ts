/**
 * Analytics Slice
 * Manages spending analytics and insights
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { SpendingAnalytics, AIInsight } from '../../types';

interface AnalyticsState {
  analytics: SpendingAnalytics | null;
  insights: AIInsight[];
  isLoading: boolean;
  error: string | null;
  dateRange: { start: string; end: string };
}

const initialState: AnalyticsState = {
  analytics: null,
  insights: [],
  isLoading: false,
  error: null,
  dateRange: {
    start: new Date(new Date().setDate(1)).toISOString(),
    end: new Date().toISOString(),
  },
};

export const fetchAnalytics = createAsyncThunk(
  'analytics/fetchData',
  async ({ start, end }: { start: string; end: string }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/analytics?start=${start}&end=${end}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!response.ok) throw new Error('Failed to fetch analytics');
      return await response.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const fetchInsights = createAsyncThunk(
  'analytics/fetchInsights',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/insights', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!response.ok) throw new Error('Failed to fetch insights');
      return await response.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    setDateRange: (state, action: PayloadAction<{ start: string; end: string }>) => {
      state.dateRange = action.payload;
    },
    markInsightAsRead: (state, action: PayloadAction<string>) => {
      const insight = state.insights.find((i) => i.id === action.payload);
      if (insight) {
        insight.isRead = true;
      }
    },
    dismissInsight: (state, action: PayloadAction<string>) => {
      state.insights = state.insights.filter((i) => i.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnalytics.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.analytics = action.payload.data;
      })
      .addCase(fetchAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchInsights.fulfilled, (state, action) => {
        state.insights = action.payload.data;
      });
  },
});

export const { setDateRange, markInsightAsRead, dismissInsight } = analyticsSlice.actions;

export default analyticsSlice.reducer;
