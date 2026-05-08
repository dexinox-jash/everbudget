/**
 * Authentication Slice
 * Manages user auth state, login/logout flows
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { User, UserPreferences } from '../../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  token: string | null;
  onboardingComplete: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
  token: localStorage.getItem('token'),
  onboardingComplete: localStorage.getItem('onboardingComplete') === 'true',
};

// Async thunks
export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      // In production, replace with actual API call
      const mockUser: User = {
        id: '1',
        email: credentials.email,
        displayName: 'Alex Morgan',
        avatarUrl: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        preferences: {
          currency: 'USD',
          language: 'en',
          theme: 'system',
          notificationsEnabled: true,
          weeklyReportEnabled: true,
          budgetAlertsEnabled: true,
        },
        subscription: 'pro',
      };
      
      const mockToken = 'mock-jwt-token';
      localStorage.setItem('token', mockToken);
      
      return { user: mockUser, token: mockToken };
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData: { email: string; password: string; displayName: string }, { rejectWithValue }) => {
    try {
      const mockUser: User = {
        id: '1',
        email: userData.email,
        displayName: userData.displayName,
        avatarUrl: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        preferences: {
          currency: 'USD',
          language: 'en',
          theme: 'system',
          notificationsEnabled: true,
          weeklyReportEnabled: true,
          budgetAlertsEnabled: true,
        },
        subscription: 'free',
      };
      
      const mockToken = 'mock-jwt-token';
      localStorage.setItem('token', mockToken);
      
      return { user: mockUser, token: mockToken };
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.token = null;
      localStorage.removeItem('token');
    },
    updateUserPreferences: (state, action: PayloadAction<Partial<UserPreferences>>) => {
      if (state.user) {
        state.user.preferences = { ...state.user.preferences, ...action.payload };
      }
    },
    completeOnboarding: (state) => {
      state.onboardingComplete = true;
      localStorage.setItem('onboardingComplete', 'true');
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setUser,
  logout,
  updateUserPreferences,
  completeOnboarding,
  clearError,
} = authSlice.actions;

export default authSlice.reducer;
