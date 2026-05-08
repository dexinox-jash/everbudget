# EverBudget - Complete Project Documentation

> **The Definitive Guide for AI Agents and Developers**

**Version:** 2.1 iOS-Mobile  
**Last Updated:** March 2025  
**Status:** Production-Ready PWA  
**Target Platform:** Web (Mobile-First PWA)

---

## 📚 Table of Contents

1. [Project Overview](#1-project-overview)
2. [Vision & Goals](#2-vision--goals)
3. [Architecture Overview](#3-architecture-overview)
4. [Directory Structure](#4-directory-structure)
5. [Technology Stack](#5-technology-stack)
6. [Features Specification](#6-features-specification)
7. [Database Schema](#7-database-schema)
8. [State Management](#8-state-management)
9. [UI/UX Design System](#9-uiux-design-system)
10. [Code Patterns & Conventions](#10-code-patterns--conventions)
11. [Authentication Flow](#11-authentication-flow)
12. [API Layer](#12-api-layer)
13. [Testing Strategy](#13-testing-strategy)
14. [Deployment Guide](#14-deployment-guide)
15. [Environment Configuration](#15-environment-configuration)
16. [Known Issues](#16-known-issues)
17. [Roadmap](#17-roadmap)
18. [Quick Start for AI Agents](#18-quick-start-for-ai-agents)

---

## 1. Project Overview

### 1.1 What is EverBudget?

EverBudget is an **AI-powered personal finance tracking web application** designed with a mobile-first approach. It combines traditional budgeting features with modern AI capabilities to provide actionable financial insights.

### 1.2 Unique Value Proposition

> "The smart budget app that actually helps you spend less without the guilt. Built for modern life - irregular income, shared finances, and subscription overload."

**Key Differentiators:**
- 🤖 AI-powered financial insights and coaching
- 📸 Receipt scanning with OCR
- 🗣️ Natural language transaction input
- 👫 Couples/shared budget collaboration
- 📱 Native iOS-style mobile experience
- 🔄 Real-time sync across devices

### 1.3 Target Audience

| Segment | Characteristics | Needs |
|---------|----------------|-------|
| **Gen Z** (18-26) | Mobile-first, BNPL users, experience-focused | Simple UI, gamification, education |
| **Millennials** (27-42) | Home buying, starting families, student loans | Comprehensive view, automation, couples features |
| **Gig Workers** | Irregular income, project-based | Flexible budgeting, tax prep, expense tracking |
| **Couples** | Shared expenses, financial transparency | Collaboration tools, privacy controls, communication |

### 1.4 Market Context

- **Market Size:** $31.7B (2025) → $173.6B (2035)
- **Key Opportunity:** Mint shut down March 2024, displacing 20M+ users
- **Gap:** No truly free, comprehensive alternative with AI features

---

## 2. Vision & Goals

### 2.1 Long-term Vision

Become the **#1 AI-powered personal finance app** for mobile users who want intelligent budgeting without complexity.

### 2.2 Core Goals

1. **Simplify Budgeting** - Reduce time spent on manual entry through automation
2. **Provide Actionable Insights** - Not just tracking, but prescriptive recommendations
3. **Empower Financial Wellness** - Reduce money stress through clarity and control
4. **Enable Collaboration** - Make shared finances transparent and conflict-free

### 2.3 Accomplishments to Date

✅ **MVP Complete (v1.0)**
- User authentication (Email + Google Sign-In)
- Transaction CRUD with categorization
- Budget management with alerts
- Category management (Income/Expense)
- AI insights and spending analysis
- PWA with offline support
- Firebase backend with real-time sync

✅ **Mobile-First Redesign (v2.0)**
- iOS-style UI/UX overhaul
- Bottom navigation
- Swipe gestures
- Touch-optimized inputs
- Safe area support for notched devices

✅ **AI Enhancement (v2.1)**
- Everbudget AI Chat interface
- Natural language processing
- Financial-only AI restriction
- Quick action suggestions

---

## 3. Architecture Overview

### 3.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │   React UI   │  │  Redux Store │  │  Service Worker  │  │
│  │  Components  │  │   (State)    │  │     (PWA)        │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/HTTPS
┌────────────────────────▼────────────────────────────────────┐
│                      API LAYER                              │
│              Firebase SDK (Client-side)                     │
│     Auth    │    Firestore    │    Storage (optional)       │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                     DATA LAYER                              │
│                   Firebase Services                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  Firebase    │  │   Cloud      │  │   Cloud          │  │
│  │   Auth       │  │  Firestore   │  │   Functions      │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| **Firebase over custom backend** | Rapid development, real-time sync, managed auth, free tier generous |
| **Redux Toolkit over Context** | Complex state management, time-travel debugging, dev tools |
| **Inline styles over CSS-in-JS** | Dynamic theming without library overhead, easier for AI to generate |
| **PWA over native app** | Single codebase, instant updates, no app store approval, web-first |
| **Firestore over Realtime DB** | Better querying, data structuring, offline persistence |

---

## 4. Directory Structure

```
everbudget-web/
├── .github/
│   └── workflows/
│       └── deploy.yml              # CI/CD for Firebase Hosting
├── dist/                           # Production build output
├── public/
│   ├── logo.png                    # App logo
│   ├── icon-192.png                # PWA icon (192x192)
│   ├── icon-512.png                # PWA icon (512x512)
│   ├── manifest.json               # Web app manifest
│   └── vite.svg                    # Vite logo
├── src/
│   ├── components/
│   │   ├── chat/
│   │   │   ├── EverbudgetAIChat.tsx   # AI chat component
│   │   │   └── index.ts
│   │   └── navigation/
│   │       ├── BottomNav.tsx          # Mobile bottom nav
│   │       └── MainLayout.tsx         # App shell/layout
│   ├── constants/
│   │   └── emojis.ts                  # Centralized emoji definitions
│   ├── database/
│   │   ├── firebase/
│   │   │   ├── TransactionRepository.ts   # Transaction CRUD
│   │   │   ├── CategoryRepository.ts      # Category CRUD
│   │   │   ├── BudgetRepository.ts        # Budget CRUD
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── hooks/
│   │   └── usePWA.ts                  # PWA install hook
│   ├── lib/
│   │   ├── firebase.ts                # Firebase initialization
│   │   └── database.types.ts          # TypeScript types
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── RegisterScreen.tsx
│   │   │   └── ForgotPasswordScreen.tsx
│   │   ├── AddTransactionScreen.tsx
│   │   ├── AIChatScreen.tsx
│   │   ├── BudgetScreen.tsx
│   │   ├── CategoriesScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── InsightsScreen.tsx
│   │   ├── TransactionsScreen.tsx
│   │   └── index.ts
│   ├── services/
│   │   ├── ai/
│   │   │   └── index.ts              # AI insight algorithms
│   │   └── firebaseAuth.ts           # Auth service
│   ├── store/
│   │   ├── slices/
│   │   │   ├── authSlice.ts
│   │   │   ├── transactionSlice.ts
│   │   │   ├── categorySlice.ts
│   │   │   ├── budgetSlice.ts
│   │   │   └── aiInsightsSlice.ts
│   │   ├── hooks.ts
│   │   └── index.ts
│   ├── styles/
│   │   ├── mobile.css                # Mobile-first CSS
│   │   ├── animations.css            # Animation library
│   │   └── ios-design.css            # iOS design system
│   ├── theme/
│   │   └── index.ts                  # Theme provider
│   ├── types/
│   │   └── index.ts                  # Global TypeScript types
│   ├── utils/
│   │   └── format.ts                 # Formatting utilities
│   ├── App.tsx                       # Root component
│   ├── main.tsx                      # Entry point
│   └── vite-env.d.ts
├── .env.example                      # Environment template
├── .eslintrc.cjs
├── .gitignore
├── firebase.json                     # Firebase config
├── firestore.indexes.json            # Firestore indexes
├── firestore.rules                   # Security rules
├── index.html
├── package.json
├── package-lock.json
├── PROJECT_GUIDE.md                  # This file
├── README.md
├── TESTING_REPORT.md                 # Testing analysis
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

---

## 5. Technology Stack

### 5.1 Core Technologies

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| **Framework** | React | ^18.3 | UI library |
| **Language** | TypeScript | ^5.6 | Type safety |
| **Build Tool** | Vite | ^6.0 | Fast dev/build |
| **State Management** | Redux Toolkit | ^2.5 | Global state |
| **Router** | React Router DOM | ^7.1 | Navigation |
| **Styling** | Inline Styles | - | Dynamic theming |
| **Icons** | Apple iOS Emojis | - | Native feel |

### 5.2 Backend Services (Firebase)

| Service | Purpose | Usage |
|---------|---------|-------|
| **Firebase Auth** | Authentication | Email/Password, Google Sign-In |
| **Cloud Firestore** | Database | Transactions, categories, budgets, profiles |
| **Firebase Hosting** | Deployment | PWA hosting with CDN |
| **Cloud Storage** | File storage | (Future) Receipt images |
| **FCM** | Push notifications | (Future) Bill reminders |

### 5.3 Development Tools

| Tool | Purpose |
|------|---------|
| **ESLint** | Code linting |
| **Vite PWA Plugin** | PWA generation |
| **Workbox** | Service worker |
| **Firebase CLI** | Deployment |

### 5.4 Key Dependencies

```json
{
  "dependencies": {
    "firebase": "^11.4.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-redux": "^9.2.0",
    "@reduxjs/toolkit": "^2.5.0",
    "react-router-dom": "^7.1.3",
    "date-fns": "^4.1.0",
    "lucide-react": "^0.473.0"
  }
}
```

---

## 6. Features Specification

### 6.1 Authentication System

**Features:**
- Email/password registration and login
- Google Sign-In (OAuth)
- Password reset via email
- Session persistence
- Automatic profile creation

**Files:**
- `src/services/firebaseAuth.ts`
- `src/store/slices/authSlice.ts`
- `src/screens/auth/LoginScreen.tsx`
- `src/screens/auth/RegisterScreen.tsx`

### 6.2 Transaction Management

**Features:**
- Create income/expense transactions
- Categorize transactions
- Edit transaction details
- Delete transactions (swipe gesture)
- Search transactions
- Filter by date range
- View recent transactions

**Transaction Model:**
```typescript
interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'income' | 'expense';
  categoryId: string;
  description: string | null;
  note: string | null;
  date: number; // timestamp
  source: string;
  createdAt: number;
  updatedAt: number;
  // Computed fields
  categoryName?: string;
  categoryIcon?: string;
  categoryColor?: string;
}
```

**Files:**
- `src/screens/TransactionsScreen.tsx`
- `src/screens/AddTransactionScreen.tsx`
- `src/database/firebase/TransactionRepository.ts`
- `src/store/slices/transactionSlice.ts`

### 6.3 Category Management

**Features:**
- Create custom categories
- Edit category details
- Delete categories (with protection for defaults)
- Toggle between Income/Expense categories
- Color and icon customization
- Default categories auto-created on signup

**Category Model:**
```typescript
interface Category {
  id: string;
  name: string;
  icon: string; // emoji
  color: string; // hex
  type: 'income' | 'expense';
  isDefault: boolean;
  sortOrder: number;
  createdAt: number;
}
```

**Files:**
- `src/screens/CategoriesScreen.tsx`
- `src/database/firebase/CategoryRepository.ts`
- `src/store/slices/categorySlice.ts`

### 6.4 Budget Management

**Features:**
- Create budgets for categories
- Set budget amount and period (weekly/monthly/yearly)
- Track spending against budget
- Visual progress indicators
- Budget alerts at thresholds
- Deactivate budgets

**Budget Model:**
```typescript
interface Budget {
  id: string;
  categoryId: string | null;
  categoryName?: string;
  categoryIcon?: string;
  categoryColor?: string;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: number;
  endDate: number | null;
  alertThreshold: number; // percentage (0-100)
  isActive: boolean;
  createdAt: number;
  updatedAt: number;
  // Computed fields
  spent?: number;
  remaining?: number;
  percentageUsed?: number;
  isOverBudget?: boolean;
}
```

**Files:**
- `src/screens/BudgetScreen.tsx`
- `src/database/firebase/BudgetRepository.ts`
- `src/store/slices/budgetSlice.ts`

### 6.5 AI Insights & Chat

**Features:**
- Spending pattern analysis
- Budget adherence tracking
- Unusual spending alerts
- Personalized recommendations
- Natural language chat interface
- Quick action suggestions
- Financial-only AI restriction

**AI Capabilities:**
- Budget status queries
- Spending analysis
- Category breakdown
- Savings suggestions
- Alert notifications

**Files:**
- `src/components/chat/EverbudgetAIChat.tsx`
- `src/screens/AIChatScreen.tsx`
- `src/screens/InsightsScreen.tsx`
- `src/services/ai/index.ts`
- `src/store/slices/aiInsightsSlice.ts`

### 6.6 Dashboard

**Features:**
- Balance overview (income/expense/net)
- Monthly statistics chart
- Recent transactions list
- Budget progress preview
- Quick action buttons
- AI insights summary

**Files:**
- `src/screens/DashboardScreen.tsx`

---

## 7. Database Schema

### 7.1 Firestore Collections

```
profiles/{userId}
├── id: string
├── email: string
├── name: string
├── avatar: string | null
├── currency: string (default: 'USD')
├── createdAt: timestamp
└── updatedAt: timestamp

categories/{categoryId}
├── id: string
├── userId: string (reference to profiles)
├── name: string
├── icon: string
├── color: string
├── type: 'income' | 'expense'
├── isDefault: boolean
├── sortOrder: number
└── createdAt: timestamp

transactions/{transactionId}
├── id: string
├── userId: string
├── amount: number
├── type: 'income' | 'expense'
├── categoryId: string | null
├── description: string | null
├── note: string | null
├── date: timestamp
├── source: string
├── createdAt: timestamp
└── updatedAt: timestamp

budgets/{budgetId}
├── id: string
├── userId: string
├── categoryId: string | null
├── amount: number
├── period: 'weekly' | 'monthly' | 'yearly'
├── startDate: timestamp
├── endDate: timestamp | null
├── alertThreshold: number
├── isActive: boolean
├── createdAt: timestamp
└── updatedAt: timestamp
```

### 7.2 Firestore Indexes

**Required Composite Indexes:**

```json
{
  "indexes": [
    {
      "collectionGroup": "transactions",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "date", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "transactions",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "type", "order": "ASCENDING" },
        { "fieldPath": "date", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "categories",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "type", "order": "ASCENDING" },
        { "fieldPath": "sortOrder", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "budgets",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "isActive", "order": "ASCENDING" }
      ]
    }
  ]
}
```

### 7.3 Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }

    // Profiles - users can only access their own
    match /profiles/{userId} {
      allow read, write: if isOwner(userId);
    }

    // Categories - user-scoped
    match /categories/{categoryId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update, delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }

    // Transactions - user-scoped
    match /transactions/{transactionId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update, delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }

    // Budgets - user-scoped
    match /budgets/{budgetId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update, delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
  }
}
```

---

## 8. State Management

### 8.1 Redux Store Structure

```typescript
interface RootState {
  auth: {
    user: User | null;
    session: any | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
  };
  transactions: {
    items: Transaction[];
    monthlyStats: MonthlyStats[];
    balance: { income: number; expense: number; balance: number };
    isLoading: boolean;
    error: string | null;
    searchQuery: string;
  };
  categories: {
    items: Category[];
    incomeCategories: Category[];
    expenseCategories: Category[];
    isLoading: boolean;
    error: string | null;
  };
  budgets: {
    items: Budget[];
    alerts: Budget[];
    isLoading: boolean;
    error: string | null;
  };
  aiInsights: {
    insights: SpendingInsight[];
    summary: AISummary | null;
    predictedSpending: number;
    isLoading: boolean;
    error: string | null;
  };
}
```

### 8.2 Redux Patterns

**Async Thunks Pattern:**
```typescript
export const loadTransactions = createAsyncThunk(
  'transactions/load',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as RootState;
      if (!auth.user) throw new Error('Not authenticated');
      
      const [transactions, stats, balance] = await Promise.all([
        getRecentTransactions(auth.user.id, 50),
        getMonthlyStats(auth.user.id, 6),
        getBalance(auth.user.id),
      ]);
      
      return { transactions, stats, balance };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed');
    }
  }
);
```

**Slice Pattern:**
```typescript
const transactionSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    // Synchronous reducers
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadTransactions.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadTransactions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.transactions;
      })
      .addCase(loadTransactions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  }
});
```

### 8.3 Custom Hooks

```typescript
// Typed hooks
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Usage in components
const dispatch = useAppDispatch();
const { items, isLoading } = useAppSelector(state => state.transactions);
```

---

## 9. UI/UX Design System

### 9.1 Color Palette

**Dark Romance Theme (Primary):**
```typescript
const theme = {
  colors: {
    background: '#0A0A0A',      // Pure black (OLED optimized)
    surface: '#111111',
    card: '#161616',
    input: '#1C1C1E',
    primary: '#8B0000',         // Deep red
    primaryLight: '#A52A2A',
    primaryDark: '#4A0000',
    text: '#FFFFFF',
    textSecondary: '#B0B0B0',
    textMuted: '#666666',
    border: '#222222',
    error: '#B22222',
    success: '#2E8B57',
  }
};
```

**iOS System Colors (Alternative):**
```typescript
const iosColors = {
  background: '#000000',
  card: '#1C1C1E',
  systemRed: '#FF3B30',
  systemGreen: '#34C759',
  systemBlue: '#0A84FF',
  systemOrange: '#FF9500',
  systemGray: '#8E8E93',
  label: '#FFFFFF',
  secondaryLabel: '#EBEBF5',
};
```

### 9.2 Typography

```typescript
const typography = {
  largeTitle: { fontSize: '34px', fontWeight: 700 },
  title1: { fontSize: '28px', fontWeight: 700 },
  title2: { fontSize: '22px', fontWeight: 700 },
  title3: { fontSize: '20px', fontWeight: 600 },
  headline: { fontSize: '17px', fontWeight: 600 },
  body: { fontSize: '17px', fontWeight: 400 },
  callout: { fontSize: '16px', fontWeight: 400 },
  subhead: { fontSize: '15px', fontWeight: 400 },
  footnote: { fontSize: '13px', fontWeight: 400 },
  caption: { fontSize: '12px', fontWeight: 400 },
};
```

### 9.3 Spacing

```typescript
const spacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  xxl: '48px',
  // Touch targets
  touchMin: '44px',
  buttonHeight: '56px',
  inputHeight: '56px',
};
```

### 9.4 Border Radius

```typescript
const borderRadius = {
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '20px',
  full: '9999px',
};
```

### 9.5 Shadows

```typescript
const shadows = {
  card: '0 4px 20px rgba(0, 0, 0, 0.3)',
  elevated: '0 8px 32px rgba(0, 0, 0, 0.4)',
  primary: '0 4px 16px rgba(139, 0, 0, 0.4)',
};
```

---

## 10. Code Patterns & Conventions

### 10.1 Component Structure

```typescript
// 1. Imports
import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

// 2. Types
interface Props {
  title: string;
  onPress: () => void;
}

// 3. Component
export default function ComponentName({ title, onPress }: Props) {
  // Hooks
  const dispatch = useAppDispatch();
  const [localState, setLocalState] = useState('');
  
  // Handlers
  const handlePress = () => {
    onPress();
  };
  
  // Render
  return (
    <div style={styles.container}>
      <h1 style={styles.title}>{title}</h1>
    </div>
  );
}

// 4. Styles (co-located)
const styles = {
  container: {
    padding: '16px',
    backgroundColor: '#161616',
  },
  title: {
    fontSize: '20px',
    fontWeight: 600,
  },
} as const;
```

### 10.2 Error Handling Pattern

```typescript
try {
  await dispatch(someAction()).unwrap();
} catch (err: any) {
  // User-friendly error message
  const message = err.message || 'Something went wrong. Please try again.';
  setError(message);
  
  // Log for debugging
  console.error('Action failed:', err);
}
```

### 10.3 Loading State Pattern

```typescript
const [isLoading, setIsLoading] = useState(false);

const handleAction = async () => {
  setIsLoading(true);
  setError(null);
  
  try {
    await performAction();
  } catch (err) {
    setError(err.message);
  } finally {
    setIsLoading(false);
  }
};

// In JSX
<button disabled={isLoading}>
  {isLoading ? 'Loading...' : 'Submit'}
</button>
```

### 10.4 Form Input Pattern

```typescript
const [value, setValue] = useState('');
const [error, setError] = useState('');

const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setValue(e.target.value);
  if (error) setError(''); // Clear error on change
};

const handleSubmit = () => {
  if (!value.trim()) {
    setError('This field is required');
    return;
  }
  // Submit
};

// In JSX
<div>
  <input
    value={value}
    onChange={handleChange}
    style={{
      border: `1px solid ${error ? '#EF4444' : '#2A2A2A'}`,
    }}
  />
  {error && <span style={{ color: '#EF4444' }}>{error}</span>}
</div>
```

---

## 11. Authentication Flow

### 11.1 Sign Up Flow

```
User fills form → dispatch(signUp) → Firebase Auth creates user
    ↓
Create profile in Firestore → Create default categories
    ↓
Redirect to Dashboard
```

### 11.2 Sign In Flow

```
User fills form → dispatch(signIn) → Firebase Auth verifies
    ↓
Load user profile → Load initial data (transactions, categories, budgets)
    ↓
Redirect to Dashboard
```

### 11.3 Google Sign-In Flow

```
User clicks Google button → Google Auth popup → Firebase Auth links
    ↓
Check if new user → If yes: create profile + default categories
    ↓
Load data → Redirect to Dashboard
```

### 11.4 Protected Routes

```typescript
function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAppSelector(state => state.auth);
  
  if (isLoading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" />;
  
  return children;
}
```

---

## 12. API Layer

### 12.1 Repository Pattern

All Firebase operations are abstracted through repository functions:

```typescript
// TransactionRepository.ts
export const createTransaction = async (
  userId: string,
  input: CreateTransactionInput
): Promise<Transaction> => {
  const docRef = await addDoc(collection(db, 'transactions'), {
    ...input,
    userId,
    createdAt: Date.now(),
  });
  return { id: docRef.id, ...input, createdAt: Date.now() };
};

export const getRecentTransactions = async (
  userId: string,
  limitCount: number = 10
): Promise<Transaction[]> => {
  const q = query(
    collection(db, 'transactions'),
    where('userId', '==', userId),
    orderBy('date', 'desc'),
    limit(limitCount)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};
```

### 12.2 Error Handling

All repository functions throw user-friendly errors:

```typescript
try {
  return await getRecentTransactions(userId);
} catch (error) {
  throw new Error(`Failed to load transactions: ${error.message}`);
}
```

---

## 13. Testing Strategy

### 13.1 Testing Approach

- **Unit Tests:** Individual functions, utilities, reducers
- **Integration Tests:** Component + store interaction
- **E2E Tests:** Full user flows (Future)

### 13.2 Test File Locations

```
src/
├── __tests__/
│   ├── unit/
│   ├── integration/
│   └── e2e/
└── components/
    └── ComponentName/
        └── ComponentName.test.tsx
```

### 13.3 Critical Test Cases

1. Authentication flows
2. Transaction CRUD operations
3. Budget calculations
4. Category management
5. AI chat responses (financial-only restriction)
6. Offline behavior

---

## 14. Deployment Guide

### 14.1 Prerequisites

- Firebase CLI installed: `npm install -g firebase-tools`
- Firebase project created
- Environment variables configured

### 14.2 Deployment Steps

```bash
# 1. Build production bundle
npm run build

# 2. Login to Firebase (if not already)
firebase login

# 3. Deploy to hosting
firebase deploy --only hosting

# 4. Or deploy everything (hosting + firestore rules + indexes)
firebase deploy
```

### 14.3 Post-Deployment Checklist

- [ ] Verify site loads: `https://your-project.web.app`
- [ ] Test authentication
- [ ] Test data operations
- [ ] Check PWA installation
- [ ] Verify Firestore rules active
- [ ] Test on mobile device

---

## 15. Environment Configuration

### 15.1 Required Environment Variables

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef

# Optional (for future features)
VITE_PLAID_CLIENT_ID=       # For bank sync
VITE_OPENAI_API_KEY=        # For AI features
VITE_SENTRY_DSN=            # For error tracking
```

### 15.2 Setup Instructions

1. Copy `.env.example` to `.env`
2. Get Firebase config from Project Settings → General → Your Apps
3. Paste values into `.env`
4. Never commit `.env` to git (it's in .gitignore)

---

## 16. Known Issues

### 16.1 Critical Issues (Fix Required)

1. **updateCategory Not Saving**
   - File: `categorySlice.ts:63-77`
   - Issue: Thunk updates Redux but not Firebase
   - Fix: Add repository call

2. **Division by Zero in AI Chat**
   - File: `EverbudgetAIChat.tsx:130`
   - Issue: Crashes when budget is $0
   - Fix: Add null check

3. **Missing Firestore Indexes**
   - Impact: Query failures in production
   - Fix: Add composite indexes

### 16.2 Performance Issues

1. **Full Collection Scan**
   - Search downloads all transactions
   - Solution: Implement server-side search

2. **N+1 Queries**
   - Budget calculation queries each budget separately
   - Solution: Batch queries or use Cloud Functions

### 16.3 UI Issues

1. **Safe Area Handling**
   - iPhone Dynamic Island overlap
   - Solution: Use `env(safe-area-inset-bottom)`

2. **Reduced Motion**
   - Animations don't respect accessibility
   - Solution: Add `prefers-reduced-motion` checks

---

## 17. Roadmap

### Phase 1: Stability (Weeks 1-2)
- [ ] Fix critical bugs
- [ ] Add Firestore indexes
- [ ] Performance optimization
- [ ] Accessibility improvements

### Phase 2: Core Features (Weeks 3-6)
- [ ] Plaid bank sync integration
- [ ] Recurring transactions
- [ ] Bill reminders
- [ ] Export functionality

### Phase 3: AI & Collaboration (Weeks 7-10)
- [ ] Auto-categorization ML
- [ ] Shared budgets for couples
- [ ] Predictive analytics
- [ ] Anomaly detection

### Phase 4: Advanced (Weeks 11-14)
- [ ] Investment tracking
- [ ] Debt payoff planner
- [ ] Receipt scanning improvements
- [ ] Advanced reporting

### Phase 5: Scale (Ongoing)
- [ ] Native app versions (React Native)
- [ ] WebSocket real-time sync
- [ ] Advanced AI coaching
- [ ] Community features

---

## 18. Quick Start for AI Agents

### 18.1 Understanding a New Task

When given a new feature or bug fix:

1. **Read this guide** - Understand architecture and patterns
2. **Check existing code** - Find similar implementations
3. **Follow conventions** - Use established patterns
4. **Test thoroughly** - Verify the fix/feature works
5. **Update documentation** - Keep this guide current

### 18.2 Common Tasks

**Adding a New Screen:**
1. Create file in `src/screens/`
2. Add route in `App.tsx`
3. Add to navigation (`BottomNav.tsx` or `MainLayout.tsx`)
4. Export from `screens/index.ts`

**Adding a New Feature:**
1. Create/update repository in `database/firebase/`
2. Create/update slice in `store/slices/`
3. Create/update UI in appropriate screen
4. Test integration

**Fixing a Bug:**
1. Identify the issue from `TESTING_REPORT.md`
2. Locate the relevant file
3. Apply fix following error handling patterns
4. Test the fix
5. Update `TESTING_REPORT.md`

### 18.3 Code Generation Guidelines

When generating code:

- ✅ Use TypeScript with proper types
- ✅ Use inline styles with theme colors
- ✅ Use emojis instead of icon libraries
- ✅ Use functional components with hooks
- ✅ Use Redux Toolkit for state
- ✅ Handle errors gracefully
- ✅ Add loading states
- ✅ Use safe area insets for mobile
- ❌ Don't use external CSS files
- ❌ Don't use Lucide icons (use emojis)
- ❌ Don't skip error handling
- ❌ Don't forget accessibility

### 18.4 Testing Your Changes

```bash
# Run dev server
npm run dev

# Build for production
npm run build

# Check for TypeScript errors
npx tsc --noEmit
```

### 18.5 Getting Help

- Check `TESTING_REPORT.md` for known issues
- Look at similar implementations in codebase
- Follow patterns in existing slices and repositories
- Refer to Firebase documentation for backend issues

---

## 📎 Appendix

### A. File Templates

**New Screen Template:**
```typescript
import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function NewScreen() {
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(false);
  
  return (
    <div style={{ padding: '16px' }}>
      <h1>New Screen</h1>
    </div>
  );
}
```

**New Repository Function Template:**
```typescript
export const newFunction = async (
  userId: string,
  input: InputType
): Promise<ReturnType> => {
  try {
    // Implementation
  } catch (error) {
    throw new Error(`Failed: ${error}`);
  }
};
```

### B. Emoji Reference

See `src/constants/emojis.ts` for all available emojis.

Common ones:
- 💰 Money/Finance
- 📊 Dashboard
- 📄 Transactions
- 🤖 AI
- 🎯 Budgets
- 🏷️ Categories
- ➕ Add
- ✅ Success
- ❌ Error
- ⚠️ Warning

### C. External Resources

- [Firebase Docs](https://firebase.google.com/docs)
- [Redux Toolkit Docs](https://redux-toolkit.js.org/)
- [React Router Docs](https://reactrouter.com/)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)

---

**End of Project Guide**

*This document should be updated whenever significant changes are made to the project architecture, features, or patterns.*
