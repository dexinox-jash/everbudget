# Supabase Setup Guide for EverBudget Web

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Give it a name (e.g., "everbudget")
4. Choose a region close to your users
5. Save the database password securely

## 2. Get API Credentials

1. In your project dashboard, go to **Project Settings** → **API**
2. Copy the **URL** and **anon/public** key
3. Add them to your `.env` file:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJ...
   ```

## 3. Create Database Tables

Go to **SQL Editor** → **New Query** and run:

```sql
-- Profiles table (extends auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  name text,
  avatar_url text,
  currency text default 'USD',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Categories table
create table categories (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  icon text default '📝',
  color text default '#808080',
  type text check (type in ('income', 'expense')) not null,
  is_default boolean default false,
  sort_order integer default 0,
  created_at timestamptz default now()
);

-- Transactions table
create table transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  amount decimal(12,2) not null,
  type text check (type in ('income', 'expense')) not null,
  category_id uuid references categories(id) on delete set null,
  description text,
  note text,
  date date not null,
  source text default 'manual',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Budgets table
create table budgets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  category_id uuid references categories(id) on delete cascade,
  amount decimal(12,2) not null,
  period text check (period in ('weekly', 'monthly', 'yearly')) default 'monthly',
  start_date date not null,
  end_date date,
  alert_threshold decimal(3,2) default 0.8,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Row Level Security (RLS) Policies
alter table profiles enable row level security;
alter table categories enable row level security;
alter table transactions enable row level security;
alter table budgets enable row level security;

-- Profiles: Users can only see/edit their own profile
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

-- Categories: Users can only see/edit their own categories
create policy "Users can view own categories" on categories
  for select using (auth.uid() = user_id);

create policy "Users can create own categories" on categories
  for insert with check (auth.uid() = user_id);

create policy "Users can update own categories" on categories
  for update using (auth.uid() = user_id);

create policy "Users can delete own categories" on categories
  for delete using (auth.uid() = user_id);

-- Transactions: Users can only see/edit their own transactions
create policy "Users can view own transactions" on transactions
  for select using (auth.uid() = user_id);

create policy "Users can create own transactions" on transactions
  for insert with check (auth.uid() = user_id);

create policy "Users can update own transactions" on transactions
  for update using (auth.uid() = user_id);

create policy "Users can delete own transactions" on transactions
  for delete using (auth.uid() = user_id);

-- Budgets: Users can only see/edit their own budgets
create policy "Users can view own budgets" on budgets
  for select using (auth.uid() = user_id);

create policy "Users can create own budgets" on budgets
  for insert with check (auth.uid() = user_id);

create policy "Users can update own budgets" on budgets
  for update using (auth.uid() = user_id);

create policy "Users can delete own budgets" on budgets
  for delete using (auth.uid() = user_id);

-- Function to create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create profile on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

## 4. Configure GitHub Secrets (for deployment)

1. Push your code to GitHub
2. Go to **Settings** → **Secrets and variables** → **Actions**
3. Add these repository secrets:
   - `VITE_SUPABASE_URL`: Your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY`: Your Supabase anon key

## 5. Enable GitHub Pages

1. Go to **Settings** → **Pages**
2. Source: **GitHub Actions**

## 6. Deploy

Push to the main branch and the GitHub Action will automatically deploy!

```bash
git add .
git commit -m "Initial setup"
git push origin main
```

## Features

✅ User authentication (email/password)
✅ User-scoped data with Row Level Security
✅ Real-time sync across devices
✅ Automatic profile creation on signup
✅ Default categories for new users
