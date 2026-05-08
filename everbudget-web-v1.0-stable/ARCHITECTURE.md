# 🤖 EverBudget AI - Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT (React)                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   UI Layer  │  │  State Mgmt │  │   Local Storage     │  │
│  │  (Screens)  │  │  (Redux)    │  │   (Offline Cache)   │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    SUPABASE BACKEND                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │    Auth     │  │  PostgreSQL │  │   Realtime Sync     │  │
│  │  (GoTrue)   │  │   Database  │  │   (Websockets)      │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Database Schema

### Tables

#### 1. `profiles` (extends auth.users)
```sql
- id: uuid (PK, references auth.users)
- email: text
- name: text
- avatar_url: text
- currency: text (default: 'USD')
- created_at: timestamp
- updated_at: timestamp
```

#### 2. `transactions`
```sql
- id: uuid (PK)
- user_id: uuid (FK to auth.users)
- amount: numeric
- type: text ('income' | 'expense')
- category_id: uuid (FK)
- description: text
- note: text
- date: timestamp
- source: text
- created_at: timestamp
- updated_at: timestamp
```

#### 3. `categories`
```sql
- id: uuid (PK)
- user_id: uuid (FK to auth.users)
- name: text
- icon: text
- color: text
- type: text ('income' | 'expense')
- is_default: boolean
- sort_order: integer
- created_at: timestamp
```

#### 4. `budgets`
```sql
- id: uuid (PK)
- user_id: uuid (FK to auth.users)
- category_id: uuid (FK, nullable)
- amount: numeric
- period: text ('weekly' | 'monthly' | 'yearly')
- start_date: timestamp
- end_date: timestamp (nullable)
- alert_threshold: numeric (default: 0.8)
- is_active: boolean
- created_at: timestamp
- updated_at: timestamp
```

#### 5. `sync_status`
```sql
- id: uuid (PK)
- user_id: uuid (FK)
- table_name: text
- last_synced: timestamp
- pending_changes: integer
```

## Authentication Flow

```
1. User registers/login
   ↓
2. Supabase Auth returns session (JWT)
   ↓
3. Store session in memory + localStorage
   ↓
4. All API calls include JWT in header
   ↓
5. Row Level Security (RLS) filters data by user_id
```

## Data Sync Strategy

### Online Mode
- Real-time subscriptions to database changes
- Immediate API calls for CRUD operations
- Optimistic UI updates

### Offline Mode
- LocalStorage as cache
- Queue pending operations
- Sync when connection restored

### Conflict Resolution
- Last-write-wins (timestamp-based)
- Show conflict UI for manual resolution

## Security

### Row Level Security (RLS) Policies
```sql
-- Example: Users can only see their own transactions
CREATE POLICY "Users can only view own transactions"
ON transactions FOR SELECT
USING (auth.uid() = user_id);
```

### Client-Side Security
- Never store password in localStorage
- JWT auto-refresh before expiry
- Secure HTTP-only cookies when possible
