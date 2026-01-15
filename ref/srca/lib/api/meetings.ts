import { supabase } from '@/integrations/supabase/client';

export interface MeetingAgendaItem {
  id: string;
  meeting_id: string;
  title: string;
  description?: string;
  duration_minutes: number;
  presenter_id?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  position: number;
  notes?: string;
  created_at?: string;
}

export interface MeetingActionItem {
  id: string;
  meeting_id: string;
  title: string;
  assignee_id?: string;
  due_date?: string;
  status: 'pending' | 'completed';
  created_at?: string;
}

export const meetingService = {
  // Agenda Items
  async getAgendaItems(meetingId: string) {
    const { data, error } = await supabase
      .from('meeting_agenda_items')
      .select('*')
      .eq('meeting_id', meetingId)
      .order('position', { ascending: true });

    if (error) throw error;
    return data as MeetingAgendaItem[];
  },

  async createAgendaItem(item: Partial<MeetingAgendaItem>) {
    const { data, error } = await supabase
      .from('meeting_agenda_items')
      .insert([{
        ...item,
        status: item.status || 'pending',
        position: item.position || 0
      }])
      .select()
      .single();

    if (error) throw error;
    return data as MeetingAgendaItem;
  },

  async updateAgendaItem(id: string, updates: Partial<MeetingAgendaItem>) {
    const { data, error } = await supabase
      .from('meeting_agenda_items')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as MeetingAgendaItem;
  },

  async deleteAgendaItem(id: string) {
    const { error } = await supabase
      .from('meeting_agenda_items')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async reorderAgendaItems(meetingId: string, itemIds: string[]) {
    // Update positions in batch
    const updates = itemIds.map((id, index) => ({
      id,
      position: index
    }));

    for (const update of updates) {
      await supabase
        .from('meeting_agenda_items')
        .update({ position: update.position })
        .eq('id', update.id);
    }
  },

  // Action Items
  async getActionItems(meetingId: string) {
    const { data, error } = await supabase
      .from('meeting_action_items')
      .select('*')
      .eq('meeting_id', meetingId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data as MeetingActionItem[];
  },

  async createActionItem(item: Partial<MeetingActionItem>) {
    const { data, error } = await supabase
      .from('meeting_action_items')
      .insert([{
        ...item,
        status: 'pending'
      }])
      .select()
      .single();

    if (error) throw error;
    return data as MeetingActionItem;
  },

  async updateActionItem(id: string, updates: Partial<MeetingActionItem>) {
    const { data, error } = await supabase
      .from('meeting_action_items')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as MeetingActionItem;
  },

  async toggleActionComplete(id: string) {
    const item = await supabase
      .from('meeting_action_items')
      .select('status')
      .eq('id', id)
      .single();

    if (item.error) throw item.error;

    const newStatus = item.data.status === 'completed' ? 'pending' : 'completed';
    
    const { data, error } = await supabase
      .from('meeting_action_items')
      .update({ status: newStatus })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as MeetingActionItem;
  }
};
