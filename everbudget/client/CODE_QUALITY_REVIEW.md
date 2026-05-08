# EverBudget Web App - Code Quality Review

**Date:** 2026-03-06  
**Reviewer:** Code Quality Specialist  
**Scope:** TypeScript React Application (everbudget/client)

---

## Executive Summary

The EverBudget web app demonstrates solid architectural patterns with Redux Toolkit, proper TypeScript strict mode configuration, and good component organization using the feature-based folder structure. However, several code quality issues were identified ranging from critical bugs to maintainability concerns.

**Overall Grade: B+ (Good, with room for improvement)**

---

## 1. TypeScript Quality Assessment

### ✅ Strengths

| Aspect | Status | Notes |
|--------|--------|-------|
| Strict Mode | ✅ Enabled | `tsconfig.json` line 14: `"strict": true` |
| Type Definitions | ✅ Good | Centralized in `src/types/index.ts` with 265 lines of comprehensive types |
| Interface Exports | ✅ Proper | All major types properly exported |
| Path Aliases | ✅ Configured | Clean `@/` style imports configured in both TS and Vite |
| No `any` Types | ✅ Clean | No explicit `as any` casting found in codebase |

### ⚠️ Issues Found

#### Issue 1.1: Import Order Bug (CRITICAL)
**File:** `src/App.tsx` (lines 47-68)

```typescript
// PROBLEMATIC CODE:
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAppSelector((state: RootState) => state.auth);
  // ...
};

// Import RootState type AFTER usage
import type { RootState } from './store';  // Line 68
```

**Problem:** The `RootState` type is used in the `ProtectedRoute` component (line 48) but imported at line 68. While TypeScript hoisting may prevent runtime errors, this creates a code smell and potential IDE/intellisense issues.

**Recommendation:** Move all imports to the top of the file:
```typescript
// BEFORE any component definitions:
import type { RootState } from './store';
```

#### Issue 1.2: Unused Imports
**File:** `src/features/settings/SettingsPage.tsx` (line 13)

```typescript
import { Moon } from 'lucide-react';  // Imported but never used
```

The `Moon` icon is imported but never referenced in the component.

#### Issue 1.3: Missing Type Exports in Barrel Files
**File:** `src/components/common/index.ts`

The barrel file only exports components but doesn't re-export their prop types:
```typescript
// Current - missing type exports
export { AnimatedCard } from './AnimatedCard';
export { AnimatedButton } from './AnimatedButton';
// etc.

// Recommended
export { AnimatedCard } from './AnimatedCard';
export type { AnimatedCardProps } from './AnimatedCard';
// etc.
```

---

## 2. Redux Toolkit Patterns Assessment

### ✅ Strengths

| Pattern | Implementation | Rating |
|---------|---------------|--------|
| Slice Structure | Proper separation of concerns | ⭐⭐⭐⭐⭐ |
| Async Thunks | Consistent `createAsyncThunk` usage | ⭐⭐⭐⭐⭐ |
| Type Safety | Proper `PayloadAction` typing | ⭐⭐⭐⭐⭐ |
| State Normalization | Good use of immer via RTK | ⭐⭐⭐⭐⭐ |
| Custom Hooks | `useAppDispatch` and `useAppSelector` properly typed | ⭐⭐⭐⭐⭐ |

### ⚠️ Issues Found

#### Issue 2.1: Side Effects in Reducers (VIOLATION)
**File:** `src/store/slices/uiSlice.ts` (lines 33-54)

```typescript
setTheme: (state, action: PayloadAction<ThemeMode>) => {
  state.theme = action.payload;
  localStorage.setItem('theme', action.payload);  // ❌ SIDE EFFECT!
  
  // DOM manipulation in reducer - ANTI-PATTERN
  if (action.payload === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
},
```

**Problem:** Redux reducers must be pure functions. localStorage access and DOM manipulation are side effects that violate Redux principles and can cause:
- Testability issues
- SSR incompatibility
- Unexpected behavior in time-travel debugging

**Recommendation:** Use Redux middleware or move side effects to components:
```typescript
// Option 1: Component-based approach
useEffect(() => {
  localStorage.setItem('theme', theme);
  document.documentElement.classList.toggle('dark', theme === 'dark');
}, [theme]);

// Option 2: Custom middleware
const localStorageMiddleware = store => next => action => {
  if (action.type === 'ui/setTheme') {
    localStorage.setItem('theme', action.payload);
  }
  return next(action);
};
```

#### Issue 2.2: Inconsistent Error Handling in Thunks

**Inconsistent Pattern 1 (authSlice.ts):**
```typescript
.catch((error) => rejectWithValue((error as Error).message))
```

**Inconsistent Pattern 2 (transactionsSlice.ts):**
```typescript
.catch((error) => rejectWithValue((error as Error).message))
```

**Problem:** Error type casting without proper type guards can fail at runtime.

**Recommendation:** Create a standardized error handler utility:
```typescript
// utils/errorHandler.ts
export const handleThunkError = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'An unknown error occurred';
};

// Usage in thunks:
.catch((error) => rejectWithValue(handleThunkError(error)))
```

#### Issue 2.3: Mock Data in Production Code
**File:** `src/store/slices/authSlice.ts` (lines 27-91)

The entire login/register flow uses mock data with comments like `// In production, replace with actual API call`. This is technical debt that should be resolved or clearly marked.

**Recommendation:** Create API abstraction layer:
```typescript
// services/api.ts
export const authApi = {
  login: async (credentials) => {
    // Mock implementation
  },
  register: async (userData) => {
    // Mock implementation
  },
};
```

---

## 3. React Patterns & Hooks Assessment

### ✅ Strengths

| Pattern | Implementation | Rating |
|---------|---------------|--------|
| Hook Rules | Proper dependency arrays observed | ⭐⭐⭐⭐⭐ |
| Custom Hooks | Correctly typed store hooks | ⭐⭐⭐⭐⭐ |
| Cleanup Functions | Proper timer cleanup in GaugeChart | ⭐⭐⭐⭐⭐ |
| React Query Integration | Properly configured in App.tsx | ⭐⭐⭐⭐⭐ |

### ⚠️ Issues Found

#### Issue 3.1: Memory Leak Risk - Object URL Not Revoked
**File:** `src/features/scanner/ScannerPage.tsx` (lines 36-47)

```typescript
const onDrop = useCallback((acceptedFiles: File[]) => {
  const file = acceptedFiles[0];
  if (file) {
    const url = URL.createObjectURL(file);  // Created
    setPreviewUrl(url);
    dispatch(captureImage(url));
    simulateProcessing();
    // ❌ URL.revokeObjectURL(url) never called!
  }
}, [dispatch]);
```

**Problem:** `URL.createObjectURL()` creates memory references that persist until revoked. Without cleanup, this causes memory leaks.

**Recommendation:**
```typescript
useEffect(() => {
  return () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
  };
}, [previewUrl]);

// Also revoke on reset
const handleReset = () => {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }
  dispatch(resetScanner());
  setPreviewUrl(null);
};
```

#### Issue 3.2: Missing useEffect Dependency Array
**File:** `src/features/dashboard/DashboardPage.tsx` (lines 36-38)

```typescript
useEffect(() => {
  dispatch(fetchTransactions());
}, [dispatch]);
```

While this is technically correct (dispatch is stable), the empty dependency array `[]` would be clearer intent.

#### Issue 3.3: Form Submission Without Validation
**File:** `src/features/auth/RegisterPage.tsx` (lines 27-36)

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (formData.password !== formData.confirmPassword) {
    return;  // ❌ No error feedback to user!
  }
  // ...
};
```

**Problem:** Password mismatch silently fails without user feedback.

**Recommendation:** Add error state and display feedback:
```typescript
const [validationError, setValidationError] = useState<string | null>(null);

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (formData.password !== formData.confirmPassword) {
    setValidationError('Passwords do not match');
    return;
  }
  // ...
};
```

---

## 4. Architecture & Code Organization

### ✅ Strengths

| Aspect | Implementation |
|--------|---------------|
| Feature-Based Folders | Excellent organization (`features/*`) |
| Barrel Exports | Consistent `index.ts` pattern |
| Path Aliases | Clean import statements |
| Component Composition | Good separation of layout/page components |
| CSS Architecture | Tailwind with CSS variables for theming |

### ⚠️ Issues Found

#### Issue 4.1: Empty Directory Structure
**Folder:** `src/hooks/` and `src/utils/`

These directories exist but contain no files. This indicates planned abstractions that weren't implemented.

**Recommendations for utils:**
```typescript
// utils/formatters.ts
export const formatCurrency = (amount: number, currency = 'USD') => 
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);

export const formatDate = (date: string | Date) => 
  new Intl.DateTimeFormat('en-US').format(new Date(date));

// utils/api.ts
export const apiClient = {
  get: (url: string) => fetch(url, { headers: getAuthHeaders() }),
  post: (url: string, body: unknown) => fetch(url, { 
    method: 'POST', 
    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  }),
};
```

**Recommendations for hooks:**
```typescript
// hooks/useAuth.ts
export const useAuth = () => {
  const { user, isAuthenticated } = useAppSelector(state => state.auth);
  return { user, isAuthenticated, isPro: user?.subscription === 'pro' };
};

// hooks/useLocalStorage.ts
export const useLocalStorage = <T>(key: string, initialValue: T) => {
  // Implementation for synced localStorage state
};
```

#### Issue 4.2: Duplicate localStorage Token Access Pattern
**Files:** Multiple slice files

```typescript
// Repeated pattern across files:
headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
```

This appears in:
- `transactionsSlice.ts` (line 44)
- `budgetSlice.ts` (line 31, 46)
- `goalsSlice.ts` (line 26)
- `scannerSlice.ts` (line 42)
- `analyticsSlice.ts` (line 33, 48)

**Recommendation:** Create centralized API client:
```typescript
// utils/api.ts
const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token')}`,
});

export const fetchWithAuth = (url: string, options?: RequestInit) => 
  fetch(url, { ...options, headers: { ...getAuthHeaders(), ...options?.headers } });
```

#### Issue 4.3: Hardcoded Mock Data in Components
**Files:** Multiple feature pages

- `DashboardPage.tsx`: Lines 24-29 (hardcoded transactions)
- `BudgetPage.tsx`: Lines 11-20 (hardcoded categories)
- `GoalsPage.tsx`: Lines 11-35 (hardcoded goals)
- `TransactionsPage.tsx`: Lines 10-16 (hardcoded transactions)
- `AnalyticsPage.tsx`: Lines 10-13 (hardcoded expenses)

While acceptable for prototyping, this should be clearly marked with TODOs or moved to mock data files.

---

## 5. Best Practices Assessment

### ✅ Strengths

| Practice | Status | Evidence |
|----------|--------|----------|
| React.StrictMode | ✅ Enabled | `main.tsx` line 6 |
| Keys in Lists | ✅ Proper | All `.map()` calls have unique keys |
| Event Handler Types | ✅ Typed | `React.FormEvent`, `React.ReactNode` etc. |
| Animation Cleanup | ✅ Good | Framer Motion handles unmounting |
| Image Alt Tags | ✅ Present | ScannerPage line 170 |

### ⚠️ Issues Found

#### Issue 5.1: Non-Null Assertion
**File:** `src/main.tsx` (line 5)

```typescript
ReactDOM.createRoot(document.getElementById('root')!).render(
```

**Problem:** The `!` non-null assertion assumes the element exists. This could fail if the HTML structure changes.

**Recommendation:**
```typescript
const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find root element');
ReactDOM.createRoot(rootElement).render(/* ... */);
```

#### Issue 5.2: Inconsistent Form Field Types
**Files:** LoginPage.tsx, RegisterPage.tsx

Both forms use uncontrolled inputs with `defaultValue` (ProfilePage) and controlled inputs with `value`/`onChange` (Login/Register pages). Standardize on controlled inputs for consistency.

#### Issue 5.3: Currency Formatting Duplication
**Files:** `GaugeChart.tsx` (lines 43-48)

```typescript
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};
```

This utility is defined in a component. It should be a shared utility function.

---

## 6. Technical Debt Inventory

### Missing Items (Expected but Not Found)

| Item | Expected | Actual | Priority |
|------|----------|--------|----------|
| TODO Comments | Development markers | 0 found | Low |
| FIXME Markers | Known issues | 0 found | Low |
| console.log | Debug statements | 0 found | Good! |
| ESLint Config | Linting rules | Basic config | Medium |
| API Layer | Centralized API calls | Inline fetch | High |

### Dead Code

| File | Line | Issue |
|------|------|-------|
| `AuthLayout.tsx` | 8 | `ScanLine` imported but unused |
| `SettingsPage.tsx` | 13 | `Moon` imported but unused |

### Unused Dependencies

Check `package.json` for potentially unused dependencies:
- `react-hook-form` - Not used in any reviewed component (forms use manual state)
- `zod` - Not used for validation (forms lack validation)
- `@tanstack/react-query` - Imported but Redux is used for data fetching

**Recommendation:** Either utilize these dependencies or remove them to reduce bundle size.

---

## 7. Performance Considerations

### ⚠️ Potential Issues

#### Issue 7.1: No Memoization for Expensive Computations
**File:** `transactionsSlice.ts` (lines 102-134)

The `setFilters` reducer performs filtering logic directly. For large transaction lists, this could be slow.

**Recommendation:** Consider using reselect for memoized selectors:
```typescript
import { createSelector } from '@reduxjs/toolkit';

const selectTransactions = (state: RootState) => state.transactions.items;
const selectFilters = (state: RootState) => state.transactions.filters;

export const selectFilteredTransactions = createSelector(
  [selectTransactions, selectFilters],
  (transactions, filters) => {
    // Filtering logic here - memoized
  }
);
```

#### Issue 7.2: Re-render Triggers
**File:** `MainLayout.tsx` (line 43)

```typescript
const { isSidebarOpen, theme } = useAppSelector((state) => state.ui);
const { user } = useAppSelector((state) => state.auth);
```

While not a major issue now, as the app grows, consider splitting selectors to prevent unnecessary re-renders:
```typescript
const isSidebarOpen = useAppSelector((state) => state.ui.isSidebarOpen);
const theme = useAppSelector((state) => state.ui.theme);
```

---

## 8. Security Considerations

### ⚠️ Issues Found

#### Issue 8.1: XSS Risk in ScannerPage
**File:** `src/features/scanner/ScannerPage.tsx` (line 169)

```typescript
<img src={previewUrl} alt="Receipt preview" />
```

While `URL.createObjectURL` is generally safe, ensure file type validation is strict.

#### Issue 8.2: Token Storage
JWT tokens are stored in localStorage, which is vulnerable to XSS attacks. Consider:
- Using httpOnly cookies (requires server change)
- Implementing token refresh mechanism
- Adding CSRF protection

---

## 9. Recommendations Summary

### Critical (Fix Immediately)
1. **Fix import order in `App.tsx`** - Move `RootState` import before usage
2. **Add Object URL cleanup in `ScannerPage.tsx`** - Prevent memory leaks
3. **Remove side effects from Redux reducers** - Move to middleware or components

### High Priority
4. Create centralized API client to eliminate duplicate localStorage access
5. Implement proper error handling utilities
6. Add form validation feedback (password mismatch in RegisterPage)
7. Create shared utility functions (formatters, validators)

### Medium Priority
8. Remove or utilize unused dependencies
9. Add proper TODO/FIXME comments for mock data
10. Implement reselect for expensive computations
11. Export component prop types from barrel files

### Low Priority
12. Remove unused imports (Moon, ScanLine)
13. Replace non-null assertions with proper checks
14. Standardize form input patterns (controlled vs uncontrolled)

---

## 10. Code Quality Metrics

| Metric | Score | Notes |
|--------|-------|-------|
| TypeScript Strictness | 9/10 | Strict mode enabled, minimal type casting |
| Redux Patterns | 7/10 | Good structure, but side effects in reducers |
| Component Design | 8/10 | Good composition, some missing cleanup |
| Code Reusability | 6/10 | Duplicated patterns, empty utils/hooks folders |
| Testability | 7/10 | Pure components testable, but side effects in reducers hurt |
| Documentation | 8/10 | Good inline comments, missing architectural docs |
| **Overall** | **7.5/10** | **Good quality with clear improvement areas** |

---

## Appendix: Files Reviewed

### Core Files
- `src/App.tsx`
- `src/main.tsx`
- `src/store/index.ts`
- `src/types/index.ts`

### Store Slices
- `src/store/slices/authSlice.ts`
- `src/store/slices/transactionsSlice.ts`
- `src/store/slices/budgetSlice.ts`
- `src/store/slices/goalsSlice.ts`
- `src/store/slices/uiSlice.ts`
- `src/store/slices/scannerSlice.ts`
- `src/store/slices/analyticsSlice.ts`

### Components
- `src/components/layout/MainLayout.tsx`
- `src/components/layout/AuthLayout.tsx`
- `src/components/common/AnimatedCard.tsx`
- `src/components/common/AnimatedButton.tsx`
- `src/components/common/GaugeChart.tsx`
- `src/components/common/ProgressRing.tsx`

### Feature Pages
- `src/features/dashboard/DashboardPage.tsx`
- `src/features/dashboard/TransactionsPage.tsx`
- `src/features/auth/LoginPage.tsx`
- `src/features/auth/RegisterPage.tsx`
- `src/features/budget/BudgetPage.tsx`
- `src/features/goals/GoalsPage.tsx`
- `src/features/analytics/AnalyticsPage.tsx`
- `src/features/scanner/ScannerPage.tsx`
- `src/features/settings/SettingsPage.tsx`
- `src/features/settings/ProfilePage.tsx`

### Configuration
- `tsconfig.json`
- `vite.config.ts`
- `package.json`
