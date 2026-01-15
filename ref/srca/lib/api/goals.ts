import { supabase } from '@/integrations/supabase/client';

export interface Goal {
  id: string;
  workspace_id: string;
  title: string;
  description?: string;
  type: 'goal' | 'objective' | 'key_result';
  parent_id?: string;
  owner_id?: string;
  status: 'draft' | 'active' | 'completed' | 'archived';
  progress: number;
  target_value?: number;
  current_value?: number;
  start_date?: string;
  end_date?: string;
  created_at?: string;
  updated_at?: string;
}

export interface KeyResult {
  id: string;
  goal_id: string;
  title: string;
  target_value: number;
  current_value: number;
  unit?: string;
  progress: number;
  status: 'on_track' | 'at_risk' | 'behind';
}

export const goalService = {
  async getGoals(workspaceId?: string) {
    let query = supabase
      .from('goals')
      .select('*')
      .order('created_at', { ascending: false });

    if (workspaceId) {
      query = query.eq('workspace_id', workspaceId);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data as Goal[];
  },

  async getGoal(id: string) {
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as Goal;
  },

  async getKeyResults(goalId: string) {
    const { data, error } = await supabase
      .from('key_results')
      .select('*')
      .eq('goal_id', goalId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data as KeyResult[];
  },

  async createGoal(goal: Partial<Goal>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("User not authenticated");

    const goalWithOwner = {
      ...goal,
      owner_id: goal.owner_id || user.id,
      status: goal.status || 'active',
      progress: goal.progress || 0
    };

    const { data, error } = await supabase
      .from('goals')
      .insert([goalWithOwner])
      .select()
      .single();

    if (error) throw error;
    return data as Goal;
  },

  async updateGoal(id: string, updates: Partial<Goal>) {
    const { data, error } = await supabase
      .from('goals')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Goal;
  },

  async deleteGoal(id: string) {
    const { error } = await supabase
      .from('goals')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async createKeyResult(keyResult: Partial<KeyResult>) {
    const { data, error } = await supabase
      .from('key_results')
      .insert([{
        ...keyResult,
        progress: keyResult.progress || 0,
        current_value: keyResult.current_value || 0
      }])
      .select()
      .single();

    if (error) throw error;
    return data as KeyResult;
  },

  async updateKeyResult(id: string, updates: Partial<KeyResult>) {
    // Calculate progress based on values
    let progress = updates.progress;
    if (updates.current_value !== undefined && updates.target_value) {
      progress = Math.round((updates.current_value / updates.target_value) * 100);
    }

    const { data, error } = await supabase
      .from('key_results')
      .update({ ...updates, progress })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as KeyResult;
  },

  async deleteKeyResult(id: string) {
    const { error } = await supabase
      .from('key_results')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Calculate goal progress from key results
  async recalculateGoalProgress(goalId: string) {
    const keyResults = await this.getKeyResults(goalId);
    if (keyResults.length === 0) return 0;

    const avgProgress = keyResults.reduce((sum, kr) => sum + kr.progress, 0) / keyResults.length;
    await this.updateGoal(goalId, { progress: Math.round(avgProgress) });
    return avgProgress;
  }
};
