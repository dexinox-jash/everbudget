/**
 * 🏷️ Category Slice (Web)
 * Redux state synced with Firebase
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { 
  getAllCategories, 
  getCategoriesByType, 
  createCategory, 
  updateCategory as updateCategoryRepo,
  deleteCategory as deleteCategoryRepo,
  type Category, 
  type CreateCategoryInput 
} from '@/database';

// Async Thunks
export const loadCategories = createAsyncThunk(
  'categories/load',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      const expenseCategories = await getCategoriesByType(auth.user.id, 'expense');
      const allCategories = await getAllCategories(auth.user.id);
      return { all: allCategories, expenseCategories };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to load categories');
    }
  }
);

export const addCategory = createAsyncThunk(
  'categories/add',
  async (input: CreateCategoryInput, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      const category = await createCategory(auth.user.id, input);
      return category;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to create category');
    }
  }
);

export const deleteCategory = createAsyncThunk(
  'categories/delete',
  async (id: string, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      await deleteCategoryRepo(auth.user.id, id);
      return id;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete category');
    }
  }
);

export const updateCategory = createAsyncThunk(
  'categories/update',
  async ({ id, updates }: { id: string; updates: Partial<{ name: string; limit: number; icon: string; color: string; type: 'income' | 'expense' }> }, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: { user: { id: string } | null } };
      if (!auth.user) throw new Error('Not authenticated');
      
      // Call Firebase to persist changes
      await updateCategoryRepo(auth.user.id, id, updates);
      
      return { id, updates };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update category');
    }
  }
);

// State
interface CategoryState {
  items: Category[];
  incomeCategories: Category[];
  expenseCategories: Category[];
  expenseWithStats: Category[];
  isLoading: boolean;
  error: string | null;
}

const initialState: CategoryState = {
  items: [],
  incomeCategories: [],
  expenseCategories: [],
  expenseWithStats: [],
  isLoading: false,
  error: null,
};

// Slice
const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    clearCategoryError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCategories.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.all;
        state.incomeCategories = action.payload.all.filter((c: Category) => c.type === 'income');
        state.expenseCategories = action.payload.all.filter((c: Category) => c.type === 'expense');
        state.expenseWithStats = action.payload.expenseCategories;
      })
      .addCase(loadCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(addCategory.fulfilled, (state, action) => {
        state.items.push(action.payload);
        if (action.payload.type === 'income') {
          state.incomeCategories.push(action.payload);
        } else {
          state.expenseCategories.push(action.payload);
        }
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.items = state.items.filter(c => c.id !== action.payload);
        state.incomeCategories = state.incomeCategories.filter(c => c.id !== action.payload);
        state.expenseCategories = state.expenseCategories.filter(c => c.id !== action.payload);
      })
      .addCase(updateCategory.fulfilled, (state, action) => {
        const { id, updates } = action.payload;
        const updateItem = (item: typeof state.items[0]) => {
          if (item.id === id) {
            return { ...item, ...updates };
          }
          return item;
        };
        state.items = state.items.map(updateItem);
        state.incomeCategories = state.incomeCategories.map(updateItem);
        state.expenseCategories = state.expenseCategories.map(updateItem);
      });
  },
});

export const { clearCategoryError } = categorySlice.actions;
export default categorySlice.reducer;
