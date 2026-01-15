import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { 
  Meeting, 
  MeetingParticipant,
  MeetingNote,
  MeetingAction,
  CreateMeetingInput, 
  UpdateMeetingInput, 
  mapDbRowToMeeting 
} from '@/types/meeting';
import { toast } from 'sonner';

// ===========================================
// Query Key Factory
// ===========================================

export const meetingKeys = {
  all: ['meetings'] as const,
  lists: () => [...meetingKeys.all, 'list'] as const,
  list: (workspaceId: string, filters?: MeetingFilters) => 
    [...meetingKeys.lists(), workspaceId, filters] as const,
  details: () => [...meetingKeys.all, 'detail'] as const,
  detail: (id: string) => [...meetingKeys.details(), id] as const,
  participants: (meetingId: string) => [...meetingKeys.all, 'participants', meetingId] as const,
  notes: (meetingId: string) => [...meetingKeys.all, 'notes', meetingId] as const,
  actions: (meetingId: string) => [...meetingKeys.all, 'actions', meetingId] as const,
};

// ===========================================
// Filter Interface
// ===========================================

export interface MeetingFilters {
  status?: string;
  type?: string;
  fromDate?: string;
  toDate?: string;
  projectId?: string;
  clientId?: string;
}

// ===========================================
// Fetch Functions
// ===========================================

async function fetchMeetings(workspaceId: string, filters?: MeetingFilters): Promise<Meeting[]> {
  let query = supabase
    .from('meetings')
    .select(`
      *,
      projects!project_id (id, name),
      clients!client_id (id, name)
    `)
    .eq('workspace_id', workspaceId)
    .is('cancelled_at', null)
    .order('scheduled_start', { ascending: true });

  // Apply filters
  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.type) {
    query = query.eq('meeting_type', filters.type);
  }
  if (filters?.projectId) {
    query = query.eq('project_id', filters.projectId);
  }
  if (filters?.clientId) {
    query = query.eq('client_id', filters.clientId);
  }
  if (filters?.fromDate) {
    query = query.gte('scheduled_start', filters.fromDate);
  }
  if (filters?.toDate) {
    query = query.lte('scheduled_start', filters.toDate);
  }

  const { data, error } = await query;

  if (error) throw error;

  return (data || []).map((row: any) => mapDbRowToMeeting(row));
}

async function fetchMeeting(id: string): Promise<Meeting | null> {
  const { data, error } = await supabase
    .from('meetings')
    .select(`
      *,
      projects!project_id (id, name),
      clients!client_id (id, name)
    `)
    .eq('id', id)
    .is('cancelled_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return mapDbRowToMeeting(data);
}

async function fetchMeetingParticipants(meetingId: string): Promise<MeetingParticipant[]> {
  const { data, error } = await supabase
    .from('meeting_participants')
    .select(`
      *,
      profiles!user_id (id, full_name, avatar_url)
    `)
    .eq('meeting_id', meetingId);

  if (error) throw error;

  return (data || []).map((row: any) => ({
    ...row,
    user: row.profiles ? {
      id: row.profiles.id,
      full_name: row.profiles.full_name,
      avatar_url: row.profiles.avatar_url,
    } : undefined,
  }));
}

async function fetchMeetingNotes(meetingId: string): Promise<MeetingNote[]> {
  const { data, error } = await supabase
    .from('meeting_notes')
    .select(`
      *,
      profiles!created_by (id, full_name, avatar_url)
    `)
    .eq('meeting_id', meetingId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((row: any) => ({
    ...row,
    author: row.profiles ? {
      id: row.profiles.id,
      full_name: row.profiles.full_name,
      avatar_url: row.profiles.avatar_url,
    } : undefined,
  }));
}

async function fetchMeetingActions(meetingId: string): Promise<MeetingAction[]> {
  const { data, error } = await supabase
    .from('meeting_actions')
    .select(`
      *,
      profiles!assignee_id (id, full_name, avatar_url)
    `)
    .eq('meeting_id', meetingId)
    .order('position', { ascending: true });

  if (error) throw error;

  return (data || []).map((row: any) => ({
    ...row,
    assignee: row.profiles ? {
      id: row.profiles.id,
      full_name: row.profiles.full_name,
      avatar_url: row.profiles.avatar_url,
    } : undefined,
  }));
}

// ===========================================
// Main Hook - useMeetings
// ===========================================

export function useMeetings(filters?: MeetingFilters) {
  const workspaceId = useWorkspaceId();
  const queryClient = useQueryClient();

  // Query
  const query = useQuery({
    queryKey: meetingKeys.list(workspaceId || '', filters),
    queryFn: () => fetchMeetings(workspaceId!, filters),
    enabled: !!workspaceId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Realtime subscription
  useEffect(() => {
    if (!workspaceId) return;

    const channel = supabase
      .channel(`meetings-${workspaceId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'meetings',
          filter: `workspace_id=eq.${workspaceId}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: meetingKeys.lists() });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [workspaceId, queryClient]);

  // Categorize meetings
  const now = new Date();
  const upcoming = (query.data || []).filter(m => 
    m.status === 'scheduled' && new Date(m.scheduled_start) > now
  );
  const ongoing = (query.data || []).filter(m => 
    m.status === 'in_progress' || 
    (m.status === 'scheduled' && new Date(m.scheduled_start) <= now && new Date(m.scheduled_end) >= now)
  );
  const past = (query.data || []).filter(m => 
    m.status === 'completed' || new Date(m.scheduled_end) < now
  );

  return {
    meetings: query.data || [],
    upcoming,
    ongoing,
    past,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

// ===========================================
// Single Meeting Hook
// ===========================================

export function useMeeting(meetingId: string | undefined) {
  return useQuery({
    queryKey: meetingKeys.detail(meetingId || ''),
    queryFn: () => fetchMeeting(meetingId!),
    enabled: !!meetingId,
  });
}

// ===========================================
// Meeting Participants Hook
// ===========================================

export function useMeetingParticipants(meetingId: string | undefined) {
  return useQuery({
    queryKey: meetingKeys.participants(meetingId || ''),
    queryFn: () => fetchMeetingParticipants(meetingId!),
    enabled: !!meetingId,
  });
}

// ===========================================
// Meeting Notes Hook
// ===========================================

export function useMeetingNotes(meetingId: string | undefined) {
  return useQuery({
    queryKey: meetingKeys.notes(meetingId || ''),
    queryFn: () => fetchMeetingNotes(meetingId!),
    enabled: !!meetingId,
  });
}

// ===========================================
// Meeting Actions Hook
// ===========================================

export function useMeetingActions(meetingId: string | undefined) {
  return useQuery({
    queryKey: meetingKeys.actions(meetingId || ''),
    queryFn: () => fetchMeetingActions(meetingId!),
    enabled: !!meetingId,
  });
}

// ===========================================
// Mutations
// ===========================================

export function useCreateMeeting() {
  const workspaceId = useWorkspaceId();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (meeting: Omit<CreateMeetingInput, 'workspace_id'>) => {
      if (!workspaceId) throw new Error('Workspace not found');

      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      const dbMeeting = {
        workspace_id: workspaceId,
        title: meeting.title,
        description: meeting.description,
        meeting_type: meeting.meeting_type || 'team',
        scheduled_start: meeting.scheduled_start,
        scheduled_end: meeting.scheduled_end,
        timezone: meeting.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
        location: meeting.location,
        location_type: meeting.location_type || 'virtual',
        video_link: meeting.video_link,
        video_provider: meeting.video_provider,
        project_id: meeting.project_id,
        client_id: meeting.client_id,
        team_id: meeting.team_id,
        agenda: meeting.agenda,
        created_by: user.id,
        status: 'scheduled',
      };

      const { data, error } = await supabase
        .from('meetings')
        .insert(dbMeeting)
        .select()
        .single();

      if (error) throw error;
      return mapDbRowToMeeting(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.lists() });
      toast.success('Meeting scheduled successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to schedule meeting: ${error.message}`);
    },
  });
}

export function useUpdateMeeting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: UpdateMeetingInput }) => {
      const dbUpdates: any = {};
      
      if (updates.title !== undefined) dbUpdates.title = updates.title;
      if (updates.description !== undefined) dbUpdates.description = updates.description;
      if (updates.meeting_type !== undefined) dbUpdates.meeting_type = updates.meeting_type;
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (updates.scheduled_start !== undefined) dbUpdates.scheduled_start = updates.scheduled_start;
      if (updates.scheduled_end !== undefined) dbUpdates.scheduled_end = updates.scheduled_end;
      if (updates.location !== undefined) dbUpdates.location = updates.location;
      if (updates.video_link !== undefined) dbUpdates.video_link = updates.video_link;
      if (updates.video_provider !== undefined) dbUpdates.video_provider = updates.video_provider;
      if (updates.agenda !== undefined) dbUpdates.agenda = updates.agenda;

      const { error } = await supabase
        .from('meetings')
        .update(dbUpdates)
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.lists() });
      toast.success('Meeting updated');
    },
    onError: (error: any) => {
      toast.error(`Failed to update meeting: ${error.message}`);
    },
  });
}

export function useCancelMeeting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason?: string }) => {
      const user = (await supabase.auth.getUser()).data.user;

      const { error } = await supabase
        .from('meetings')
        .update({
          cancelled_at: new Date().toISOString(),
          cancelled_by: user?.id,
          cancellation_reason: reason,
          status: 'cancelled',
        })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.lists() });
      toast.success('Meeting cancelled');
    },
    onError: (error: any) => {
      toast.error(`Failed to cancel meeting: ${error.message}`);
    },
  });
}

export function useStartMeeting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('meetings')
        .update({
          status: 'in_progress',
          actual_start: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.lists() });
      toast.success('Meeting started');
    },
  });
}

export function useEndMeeting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('meetings')
        .update({
          status: 'completed',
          actual_end: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.lists() });
      toast.success('Meeting ended');
    },
  });
}

// ===========================================
// Note Mutations
// ===========================================

export function useAddMeetingNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ meetingId, content, title }: { 
      meetingId: string; 
      content: string; 
      title?: string;
    }) => {
      const user = (await supabase.auth.getUser()).data.user;

      const { data, error } = await supabase
        .from('meeting_notes')
        .insert({
          meeting_id: meetingId,
          content,
          title,
          note_type: 'general',
          created_by: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.notes(variables.meetingId) });
      toast.success('Note added');
    },
  });
}

// ===========================================
// Action Mutations
// ===========================================

export function useAddMeetingAction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ meetingId, title, assigneeId, dueDate }: { 
      meetingId: string; 
      title: string;
      assigneeId?: string;
      dueDate?: string;
    }) => {
      const user = (await supabase.auth.getUser()).data.user;

      const { data, error } = await supabase
        .from('meeting_actions')
        .insert({
          meeting_id: meetingId,
          title,
          assignee_id: assigneeId,
          due_date: dueDate,
          status: 'pending',
          priority: 'medium',
          created_by: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.actions(variables.meetingId) });
      toast.success('Action item added');
    },
  });
}

export function useCompleteAction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, meetingId }: { id: string; meetingId: string }) => {
      const user = (await supabase.auth.getUser()).data.user;

      const { error } = await supabase
        .from('meeting_actions')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          completed_by: user?.id,
        })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.actions(variables.meetingId) });
    },
  });
}
