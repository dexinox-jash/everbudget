import { supabase } from '@/lib/supabase';

export interface Transaction {
  id: string;
  user_id: string;
  amount: number;
  type: 'income' | 'expense';
  category_id: string | null;
  categoryName?: string;
  categoryIcon?: string;
  categoryColor?: string;
  description: string | null;
  note: string | null;
  date: string;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface CreateTransactionInput {
  amount: number;
  type: 'income' | 'expense';
  categoryId?: string;
  description?: string;
  note?: string;
  date?: number;
  source?: string;
}

export interface MonthlyStats {
  month: string;
  income: number;
  expense: number;
  balance: number;
}

class TransactionRepository {
  async create(userId: string, input: CreateTransactionInput): Promise<Transaction> {
    // Get category details if provided
    let categoryName: string | undefined;
    let categoryIcon: string | undefined;
    let categoryColor: string | undefined;

    if (input.categoryId) {
      const { data: category } = await supabase
        .from('categories')
        .select('*')
        .eq('id', input.categoryId)
        .single();
      
      if (category) {
        categoryName = (category as any).name;
        categoryIcon = (category as any).icon;
        categoryColor = (category as any).color;
      }
    }

    const { data, error } = await supabase
      .from('transactions')
      .insert({
        user_id: userId,
        amount: input.amount,
        type: input.type,
        category_id: input.categoryId || null,
        description: input.description?.trim() || null,
        note: input.note?.trim() || null,
        date: input.date ? new Date(input.date).toISOString() : new Date().toISOString(),
        source: input.source?.trim() || 'manual',
      } as any)
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      ...(data as any),
      categoryName,
      categoryIcon,
      categoryColor,
    };
  }

  async getById(userId: string, id: string): Promise<Transaction | null> {
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        *,
        categories:category_id (name, icon, color)
      `)
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error) return null;

    return {
      ...(data as any),
      categoryName: (data as any).categories?.name,
      categoryIcon: (data as any).categories?.icon,
      categoryColor: (data as any).categories?.color,
    };
  }

  async getAll(userId: string, limit: number = 100): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        *,
        categories:category_id (name, icon, color)
      `)
      .eq('user_id', userId)
      .order('date', { ascending: false })
      .limit(limit);

    if (error) throw new Error(error.message);

    return ((data as any[]) || []).map((t: any) => ({
      ...t,
      categoryName: t.categories?.name,
      categoryIcon: t.categories?.icon,
      categoryColor: t.categories?.color,
    }));
  }

  async getRecent(userId: string, limit: number = 10): Promise<Transaction[]> {
    return this.getAll(userId, limit);
  }

  async update(userId: string, id: string, updates: Partial<CreateTransactionInput>): Promise<boolean> {
    const updateData: any = {};
    
    if (updates.amount !== undefined) updateData.amount = updates.amount;
    if (updates.type !== undefined) updateData.type = updates.type;
    if (updates.categoryId !== undefined) updateData.category_id = updates.categoryId;
    if (updates.description !== undefined) updateData.description = updates.description?.trim() || null;
    if (updates.note !== undefined) updateData.note = updates.note?.trim() || null;
    if (updates.date !== undefined) updateData.date = new Date(updates.date).toISOString();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('transactions')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw new Error(error.message);
    return true;
  }

  async delete(userId: string, id: string): Promise<boolean> {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw new Error(error.message);
    return true;
  }

  async getBalance(userId: string): Promise<{ income: number; expense: number; balance: number }> {
    const { data, error } = await supabase
      .from('transactions')
      .select('amount, type')
      .eq('user_id', userId);

    if (error) throw new Error(error.message);

    const income = ((data as any[]) || [])
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);
    
    const expense = ((data as any[]) || [])
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    return { income, expense, balance: income - expense };
  }

  async getMonthlyStats(userId: string, months: number = 6): Promise<MonthlyStats[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select('amount, type, date')
      .eq('user_id', userId)
      .gte('date', new Date(Date.now() - months * 30 * 24 * 60 * 60 * 1000).toISOString())
      .order('date', { ascending: true });

    if (error) throw new Error(error.message);

    // Group by month
    const monthly = new Map<string, { income: number; expense: number }>();

    ((data as any[]) || []).forEach((t: any) => {
      const date = new Date(t.date);
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; // for grouping
      const displayMonth = date.toLocaleString('default', { month: 'short', year: '2-digit' });
      
      if (!monthly.has(displayMonth)) {
        monthly.set(displayMonth, { income: 0, expense: 0 });
      }
      
      const m = monthly.get(displayMonth)!;
      if (t.type === 'income') {
        m.income += Number(t.amount);
      } else {
        m.expense += Number(t.amount);
      }
    });

    return Array.from(monthly.entries()).map(([month, amounts]) => ({
      month,
      income: amounts.income,
      expense: amounts.expense,
      balance: amounts.income - amounts.expense,
    }));
  }

  async getSpendingByCategory(userId: string) {
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        amount,
        category_id,
        categories:category_id (name, icon, color)
      `)
      .eq('user_id', userId)
      .eq('type', 'expense');

    if (error) throw new Error(error.message);

    const categoryMap = new Map<string, { 
      categoryId: string; 
      categoryName: string; 
      categoryIcon: string; 
      categoryColor: string; 
      total: number; 
      count: number;
    }>();

    ((data as any[]) || []).forEach((t: any) => {
      const catId = t.category_id || 'uncategorized';
      const catName = t.categories?.name || 'Uncategorized';
      const catIcon = t.categories?.icon || '💰';
      const catColor = t.categories?.color || '#808080';

      if (!categoryMap.has(catId)) {
        categoryMap.set(catId, {
          categoryId: catId,
          categoryName: catName,
          categoryIcon: catIcon,
          categoryColor: catColor,
          total: 0,
          count: 0,
        });
      }

      const cat = categoryMap.get(catId)!;
      cat.total += Number(t.amount);
      cat.count += 1;
    });

    const result = Array.from(categoryMap.values());
    const totalSpent = result.reduce((sum, c) => sum + c.total, 0);

    return result
      .map(c => ({
        ...c,
        percentage: totalSpent > 0 ? Math.round((c.total / totalSpent) * 100) : 0,
        transactionCount: c.count,
      }))
      .sort((a, b) => b.total - a.total);
  }

  async search(userId: string, query: string): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        *,
        categories:category_id (name, icon, color)
      `)
      .eq('user_id', userId)
      .or(`description.ilike.%${query}%,note.ilike.%${query}%`)
      .order('date', { ascending: false })
      .limit(50);

    if (error) throw new Error(error.message);

    return ((data as any[]) || []).map((t: any) => ({
      ...t,
      categoryName: t.categories?.name,
      categoryIcon: t.categories?.icon,
      categoryColor: t.categories?.color,
    }));
  }

  // Subscribe to realtime changes
  subscribeToChanges(userId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`transactions:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'transactions',
          filter: `user_id=eq.${userId}`,
        },
        callback
      )
      .subscribe();
  }
}

export const transactionRepository = new TransactionRepository();
