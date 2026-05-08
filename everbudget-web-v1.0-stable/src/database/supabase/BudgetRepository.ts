import { supabase } from '@/lib/supabase';

export interface Budget {
  id: string;
  user_id: string;
  category_id: string | null;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  start_date: string;
  end_date: string | null;
  alert_threshold: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Joined fields
  categoryName?: string;
  categoryIcon?: string;
  categoryColor?: string;
  // Computed fields
  spent?: number;
  remaining?: number;
  percentageUsed?: number;
  isOverBudget?: boolean;
}

export interface CreateBudgetInput {
  categoryId?: string;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: number;
  endDate?: number;
  alertThreshold?: number;
}

export interface UpdateBudgetInput {
  categoryId?: string | null;
  amount?: number;
  period?: 'weekly' | 'monthly' | 'yearly';
  startDate?: number;
  endDate?: number | null;
  alertThreshold?: number;
}

class BudgetRepository {
  async create(userId: string, input: CreateBudgetInput): Promise<Budget> {
    // Validate required fields
    if (typeof input.amount !== 'number' || isNaN(input.amount) || input.amount <= 0) {
      throw new Error('Budget amount must be a positive number');
    }
    if (!input.period || !['weekly', 'monthly', 'yearly'].includes(input.period)) {
      throw new Error('Period must be "weekly", "monthly", or "yearly"');
    }
    if (!input.startDate || typeof input.startDate !== 'number') {
      throw new Error('Start date is required');
    }
    if (input.alertThreshold !== undefined && (input.alertThreshold < 0 || input.alertThreshold > 1)) {
      throw new Error('Alert threshold must be between 0 and 1');
    }

    const { data, error } = await supabase
      .from('budgets')
      .insert({
        user_id: userId,
        category_id: input.categoryId || null,
        amount: input.amount,
        period: input.period,
        start_date: new Date(input.startDate).toISOString(),
        end_date: input.endDate ? new Date(input.endDate).toISOString() : null,
        alert_threshold: input.alertThreshold ?? 0.8,
        is_active: true,
      } as any)
      .select(`
        *,
        categories:category_id (name, icon, color)
      `)
      .single();

    if (error) throw new Error(error.message);

    return this.enrichBudget(data as any);
  }

  async getById(userId: string, id: string): Promise<Budget | null> {
    const { data, error } = await supabase
      .from('budgets')
      .select(`
        *,
        categories:category_id (name, icon, color)
      `)
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error) return null;

    return this.enrichBudget(data as any);
  }

  async getAllActive(userId: string): Promise<Budget[]> {
    const { data, error } = await supabase
      .from('budgets')
      .select(`
        *,
        categories:category_id (name, icon, color)
      `)
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    const budgets = await Promise.all(((data as any[]) || []).map((b: any) => this.enrichBudget(b)));
    return budgets;
  }

  async update(userId: string, id: string, updates: UpdateBudgetInput): Promise<boolean> {
    const updateData: any = {};

    if (updates.hasOwnProperty('categoryId')) {
      updateData.category_id = updates.categoryId ?? null;
    }
    if (updates.hasOwnProperty('amount')) {
      if (typeof updates.amount !== 'number' || isNaN(updates.amount) || updates.amount <= 0) {
        throw new Error('Amount must be a positive number');
      }
      updateData.amount = updates.amount;
    }
    if (updates.hasOwnProperty('period')) {
      if (!updates.period || !['weekly', 'monthly', 'yearly'].includes(updates.period)) {
        throw new Error('Period must be "weekly", "monthly", or "yearly"');
      }
      updateData.period = updates.period;
    }
    if (updates.hasOwnProperty('startDate')) {
      if (!updates.startDate || typeof updates.startDate !== 'number') {
        throw new Error('Start date must be a valid timestamp');
      }
      updateData.start_date = new Date(updates.startDate).toISOString();
    }
    if (updates.hasOwnProperty('endDate')) {
      updateData.end_date = updates.endDate ? new Date(updates.endDate).toISOString() : null;
    }
    if (updates.hasOwnProperty('alertThreshold')) {
      if (updates.alertThreshold === undefined || updates.alertThreshold < 0 || updates.alertThreshold > 1) {
        throw new Error('Alert threshold must be between 0 and 1');
      }
      updateData.alert_threshold = updates.alertThreshold;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('budgets')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw new Error(error.message);
    return true;
  }

  async delete(userId: string, id: string): Promise<boolean> {
    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw new Error(error.message);
    return true;
  }

  async deactivate(userId: string, id: string): Promise<boolean> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('budgets')
      .update({ is_active: false })
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw new Error(error.message);
    return true;
  }

  async getBudgetAlerts(userId: string): Promise<Budget[]> {
    const budgets = await this.getAllActive(userId);
    return budgets.filter(b => (b.percentageUsed ?? 0) >= (b.alert_threshold * 100));
  }

  async getAll(userId: string): Promise<Budget[]> {
    const { data, error } = await supabase
      .from('budgets')
      .select(`
        *,
        categories:category_id (name, icon, color)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    const budgets = await Promise.all(((data as any[]) || []).map((b: any) => this.enrichBudget(b)));
    return budgets;
  }

  // Enrich budget with category info and calculated stats
  private async enrichBudget(budget: any): Promise<Budget> {
    const enriched: Budget = {
      ...budget,
      categoryName: budget.categories?.name,
      categoryIcon: budget.categories?.icon,
      categoryColor: budget.categories?.color,
    };

    return this.calculateBudgetStats(enriched);
  }

  // Calculate spending for a budget
  private async calculateBudgetStats(budget: Budget): Promise<Budget> {
    const { start_date, end_date, period, amount, category_id, user_id } = budget;
    const startDate = new Date(start_date).getTime();
    const endDate = end_date ? new Date(end_date).getTime() : null;

    // Determine date range
    let rangeStart: number;
    let rangeEnd: number;

    if (endDate) {
      rangeStart = startDate;
      rangeEnd = endDate;
    } else {
      const current = new Date();
      const currentYear = current.getFullYear();
      const currentMonth = current.getMonth();
      const currentDate = current.getDate();
      
      switch (period) {
        case 'weekly': {
          const dayOfWeek = current.getDay();
          const weekStart = new Date(currentYear, currentMonth, currentDate - dayOfWeek);
          rangeStart = weekStart.getTime();
          rangeEnd = new Date(currentYear, currentMonth, currentDate - dayOfWeek + 6, 23, 59, 59, 999).getTime();
          break;
        }
        case 'monthly': {
          rangeStart = new Date(currentYear, currentMonth, 1).getTime();
          rangeEnd = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59, 999).getTime();
          break;
        }
        case 'yearly': {
          rangeStart = new Date(currentYear, 0, 1).getTime();
          rangeEnd = new Date(currentYear, 11, 31, 23, 59, 59, 999).getTime();
          break;
        }
        default: {
          rangeStart = startDate;
          rangeEnd = Date.now();
        }
      }
    }

    // Query spending
    let query = supabase
      .from('transactions')
      .select('amount')
      .eq('user_id', user_id)
      .eq('type', 'expense')
      .gte('date', new Date(rangeStart).toISOString())
      .lte('date', new Date(rangeEnd).toISOString());

    if (category_id) {
      query = query.eq('category_id', category_id);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    const spent = ((data as any[]) || []).reduce((sum, t) => sum + Number(t.amount), 0);
    const remaining = amount - spent;
    const percentageUsed = amount > 0 ? Math.min((spent / amount) * 100, 100) : 0;

    return {
      ...budget,
      spent,
      remaining,
      percentageUsed,
      isOverBudget: spent > amount,
    };
  }

  // Subscribe to realtime changes
  subscribeToChanges(userId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`budgets:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'budgets',
          filter: `user_id=eq.${userId}`,
        },
        callback
      )
      .subscribe();
  }
}

export const budgetRepository = new BudgetRepository();
