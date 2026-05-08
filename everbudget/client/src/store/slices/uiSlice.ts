/**
 * UI Slice
 * Manages UI state - modals, toasts, theme, loading states
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Toast, ModalState, ThemeMode } from '../../types';

interface UIState {
  theme: ThemeMode;
  isSidebarOpen: boolean;
  toasts: Toast[];
  modal: ModalState;
  isLoading: boolean;
  loadingMessage: string;
  activeRoute: string;
}

const initialState: UIState = {
  theme: (localStorage.getItem('theme') as ThemeMode) || 'light', // Will be updated in store initialization
  isSidebarOpen: true,
  toasts: [],
  modal: { isOpen: false, type: null },
  isLoading: false,
  loadingMessage: '',
  activeRoute: '/dashboard',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.theme = action.payload;
      localStorage.setItem('theme', action.payload);
      
      // Apply theme to document
      if (action.payload === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    },
    toggleTheme: (state) => {
      const newTheme = state.theme === 'light' ? 'dark' : 'light';
      state.theme = newTheme;
      localStorage.setItem('theme', newTheme);
      
      if (newTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    },
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.isSidebarOpen = action.payload;
    },
    addToast: (state, action: PayloadAction<Omit<Toast, 'id'>>) => {
      const id = Math.random().toString(36).substring(7);
      state.toasts.push({ ...action.payload, id });
    },
    removeToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    clearToasts: (state) => {
      state.toasts = [];
    },
    openModal: (state, action: PayloadAction<{ type: string; data?: unknown }>) => {
      state.modal = { isOpen: true, ...action.payload };
    },
    closeModal: (state) => {
      state.modal = { isOpen: false, type: null };
    },
    setLoading: (state, action: PayloadAction<{ isLoading: boolean; message?: string }>) => {
      state.isLoading = action.payload.isLoading;
      state.loadingMessage = action.payload.message || '';
    },
    setActiveRoute: (state, action: PayloadAction<string>) => {
      state.activeRoute = action.payload;
    },
  },
});

export const {
  setTheme,
  toggleTheme,
  toggleSidebar,
  setSidebarOpen,
  addToast,
  removeToast,
  clearToasts,
  openModal,
  closeModal,
  setLoading,
  setActiveRoute,
} = uiSlice.actions;

export default uiSlice.reducer;
