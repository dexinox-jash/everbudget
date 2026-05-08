import { supabase } from '@/lib/supabase';

export interface Category {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
  is_default: boolean;
  sort_order: number;
  created_at: string;
}

export interface CreateCategoryInput {
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
  is_default?: boolean;
  sort_order?: number;
}

export interface UpdateCategoryInput {
  name?: string;
  icon?: string;
  color?: string;
  type?: 'income' | 'expense';
  is_default?: boolean;
  sort_order?: number;
}

class CategoryRepository {
  async create(userId: string, input: CreateCategoryInput): Promise<Category> {
    // Validate required fields
    if (!input.name?.trim()) {
      throw new Error('Category name is required');
    }
    if (!input.icon?.trim()) {
      throw new Error('Category icon is required');
    }
    if (!input.color?.trim()) {
      throw new Error('Category color is required');
    }
    if (!input.type || !['income', 'expense'].includes(input.type)) {
      throw new Error('Category type must be "income" or "expense"');
    }

    const { data, error } = await supabase
      .from('categories')
      .insert({
        user_id: userId,
        name: input.name.trim(),
        icon: input.icon,
        color: input.color,
        type: input.type,
        is_default: input.is_default ?? false,
        sort_order: input.sort_order ?? 999,
      } as any)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as any;
  }

  async getAll(userId: string): Promise<Category[]> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data as any[]) || [];
  }

  async getById(userId: string, id: string): Promise<Category | null> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error) return null;
    return data as any;
  }

  async getByType(userId: string, type: 'income' | 'expense'): Promise<Category[]> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('user_id', userId)
      .eq('type', type)
      .order('sort_order', { ascending: true });

    if (error) throw new Error(error.message);
    return (data as any[]) || [];
  }

  async update(userId: string, id: string, updates: UpdateCategoryInput): Promise<boolean> {
    const updateData: any = {};

    if (updates.hasOwnProperty('name')) {
      const name = updates.name?.trim();
      if (!name) {
        throw new Error('Category name cannot be empty');
      }
      updateData.name = name;
    }
    if (updates.hasOwnProperty('icon')) {
      if (!updates.icon?.trim()) {
        throw new Error('Category icon cannot be empty');
      }
      updateData.icon = updates.icon;
    }
    if (updates.hasOwnProperty('color')) {
      if (!updates.color?.trim()) {
        throw new Error('Category color cannot be empty');
      }
      updateData.color = updates.color;
    }
    if (updates.hasOwnProperty('type')) {
      if (!updates.type || !['income', 'expense'].includes(updates.type)) {
        throw new Error('Category type must be "income" or "expense"');
      }
      updateData.type = updates.type;
    }
    if (updates.hasOwnProperty('is_default')) {
      updateData.is_default = updates.is_default;
    }
    if (updates.hasOwnProperty('sort_order')) {
      updateData.sort_order = updates.sort_order;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('categories')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw new Error(error.message);
    return true;
  }

  async delete(userId: string, id: string): Promise<{ success: boolean; reason?: string }> {
    // Check if category exists and is not default
    const { data: category, error: fetchError } = await supabase
      .from('categories')
      .select('is_default')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (fetchError || !category) {
      return { success: false, reason: 'Category not found' };
    }

    if ((category as any).is_default) {
      return { success: false, reason: 'Cannot delete default categories' };
    }

    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw new Error(error.message);
    return { success: true };
  }

  async existsByName(userId: string, name: string, type?: 'income' | 'expense'): Promise<boolean> {
    let query = supabase
      .from('categories')
      .select('id')
      .eq('user_id', userId)
      .ilike('name', name.trim());

    if (type) {
      query = query.eq('type', type);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);
    return ((data as any[]) || []).length > 0;
  }

  // Subscribe to realtime changes
  subscribeToChanges(userId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`categories:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'categories',
          filter: `user_id=eq.${userId}`,
        },
        callback
      )
      .subscribe();
  }
}

export const categoryRepository = new CategoryRepository();
