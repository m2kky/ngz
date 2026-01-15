import { supabase } from '@/integrations/supabase/client';
import { Flow } from '@/types/workflow';

export const flowService = {
  async getFlows() {
    const { data, error } = await supabase
      .from('flows')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return data as Flow[];
  },

  async getFlow(id: string) {
    const { data, error } = await supabase
      .from('flows')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as Flow;
  },

  async createFlow(flow: Partial<Flow>) {
    // We don't need to pass user_id manually if we have RLS + default?
    // Actually, RLS checks auth.uid(), but the column user_id needs to be set.
    // Supabase JS client usually doesn't set it automatically unless using a trigger or default value (auth.uid()).
    // Let's assume we pass it or the DB has a default.
    // The migration said `user_id UUID REFERENCES auth.users(id) NOT NULL`.
    // It is NOT default `auth.uid()`.
    // So we must pass it.

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("User not authenticated");

    const flowWithUser = {
      ...flow,
      user_id: user.id
    };

    const { data, error } = await supabase
      .from('flows')
      .insert([flowWithUser])
      .select()
      .single();

    if (error) throw error;
    return data as Flow;
  },

  async updateFlow(id: string, updates: Partial<Flow>) {
    const { data, error } = await supabase
      .from('flows')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Flow;
  },

  async deleteFlow(id: string) {
    const { error } = await supabase
      .from('flows')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
};
