import { supabase } from '@/lib/supabase';

export interface AuthCredentials {
  email: string;
  password: string;
  name?: string;
}

export const authService = {
  // Sign up with email/password
  async signUp({ email, password, name }: AuthCredentials) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name || email.split('@')[0],
        },
      },
    });

    if (error) throw error;

    // Create profile
    if (data.user) {
      await supabase.from('profiles').insert({
        id: data.user.id,
        email: data.user.email!,
        name: name || email.split('@')[0],
        currency: 'USD',
      } as any);

      // Create default categories for new user
      await this.createDefaultCategories(data.user.id);
    }

    return data;
  },

  // Sign in with email/password
  async signIn({ email, password }: AuthCredentials) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  },

  // Sign out
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  // Reset password
  async resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  },

  // Update password
  async updatePassword(newPassword: string) {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;
  },

  // Update profile
  async updateProfile(userId: string, updates: { name?: string; currency?: string }) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('profiles')
      .update(updates)
      .eq('id', userId);

    if (error) throw error;
  },

  // Get current session
  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  },

  // Get current user with profile
  async getUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    
    if (!user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    return { ...user, profile };
  },

  // Subscribe to auth changes
  onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
  },

  // Create default categories for new user
  async createDefaultCategories(userId: string) {
    const defaultCategories = [
      // Income
      { name: 'Salary', icon: '💰', color: '#2E8B57', type: 'income', is_default: true, sort_order: 1 },
      { name: 'Freelance', icon: '💻', color: '#4682B4', type: 'income', is_default: true, sort_order: 2 },
      { name: 'Investments', icon: '📈', color: '#DAA520', type: 'income', is_default: true, sort_order: 3 },
      { name: 'Gifts', icon: '🎁', color: '#FF69B4', type: 'income', is_default: true, sort_order: 4 },
      { name: 'Other Income', icon: '💵', color: '#808080', type: 'income', is_default: true, sort_order: 5 },
      // Expense
      { name: 'Food & Dining', icon: '🍽️', color: '#FF6347', type: 'expense', is_default: true, sort_order: 1 },
      { name: 'Transportation', icon: '🚗', color: '#4169E1', type: 'expense', is_default: true, sort_order: 2 },
      { name: 'Shopping', icon: '🛍️', color: '#FF1493', type: 'expense', is_default: true, sort_order: 3 },
      { name: 'Entertainment', icon: '🎬', color: '#9370DB', type: 'expense', is_default: true, sort_order: 4 },
      { name: 'Bills & Utilities', icon: '💡', color: '#FF8C00', type: 'expense', is_default: true, sort_order: 5 },
      { name: 'Health & Medical', icon: '🏥', color: '#DC143C', type: 'expense', is_default: true, sort_order: 6 },
      { name: 'Education', icon: '📚', color: '#20B2AA', type: 'expense', is_default: true, sort_order: 7 },
      { name: 'Travel', icon: '✈️', color: '#00CED1', type: 'expense', is_default: true, sort_order: 8 },
      { name: 'Home & Rent', icon: '🏠', color: '#8B4513', type: 'expense', is_default: true, sort_order: 9 },
      { name: 'Other Expense', icon: '📝', color: '#808080', type: 'expense', is_default: true, sort_order: 10 },
    ];

    const categories = defaultCategories.map(cat => ({
      ...cat,
      user_id: userId,
    }));

    const { error } = await supabase.from('categories').insert(categories as any);
    if (error) throw error;
  },
};
