import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { toast } from 'sonner';
import { 
  Team, 
  TeamMember, 
  CreateTeamInput, 
  UpdateTeamInput, 
  AddTeamMemberInput,
  mapDbRowToTeam,
  mapDbRowToTeamMember
} from '@/types/team';
import { Profile, mapDbRowToProfile } from '@/types/profile';

// ===========================================
// Query Keys
// ===========================================

export const teamKeys = {
  all: ['teams'] as const,
  lists: () => [...teamKeys.all, 'list'] as const,
  list: (workspaceId: string) => [...teamKeys.lists(), workspaceId] as const,
  details: () => [...teamKeys.all, 'detail'] as const,
  detail: (id: string) => [...teamKeys.details(), id] as const,
  members: (teamId: string) => [...teamKeys.detail(teamId), 'members'] as const,
  workspaceMembers: (workspaceId: string) => ['workspace', workspaceId, 'members'] as const,
};

// ===========================================
// Data Fetching Functions
// ===========================================

async function fetchTeams(workspaceId: string): Promise<Team[]> {
  const { data, error } = await supabase
    .from('teams')
    .select(`
      *,
      lead:created_by (
        id, email, full_name, avatar_url
      ),
      team_members (
        id, role, is_active,
        user:user_id (
          id, email, full_name, avatar_url
        )
      )
    `)
    .eq('workspace_id', workspaceId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching teams:', error);
    throw error;
  }

  return (data || []).map(mapDbRowToTeam);
}

// ... imports
import { InvitationStatus } from '@/types/enums'; // assuming we have this or use string

// ... types

export interface WorkspaceMemberWithProfile {
  id: string;
  workspace_id: string;
  user_id: string;
  status: string;
  joined_at: string;
  role?: string;
  profile?: Profile;
}

// ... existing fetchTeams ...

async function fetchWorkspaceMembers(workspaceId: string): Promise<WorkspaceMemberWithProfile[]> {
  // 1. Fetch active workspace members
  const { data: members, error: membersError } = await supabase
    .from('workspace_members')
    .select('*')
    .eq('workspace_id', workspaceId)
    .eq('status', 'active');
    
  if (membersError) throw membersError;
  if (!members || members.length === 0) return [];
  
  const userIds = members.map(m => m.user_id);
  
  // 2. Fetch profiles
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('*')
    .in('id', userIds);
    
  if (profilesError) throw profilesError;
  const profileMap = new Map(profiles?.map(p => [p.id, mapDbRowToProfile(p)]));
  
  // 3. Fetch roles
  const { data: roles, error: rolesError } = await supabase
    .from('user_roles')
    .select('user_id, role')
    .eq('workspace_id', workspaceId)
    .in('user_id', userIds);
    
  if (rolesError) throw rolesError;
  const roleMap = new Map(roles?.map(r => [r.user_id, r.role]));
  
  // 4. Merge
  return members.map(member => ({
    ...member,
    profile: profileMap.get(member.user_id),
    role: roleMap.get(member.user_id) || 'member'
  }));
}

// ... existing hooks ...

export function useInviteMember() {
  const queryClient = useQueryClient();
  const workspaceId = useWorkspaceId();

  return useMutation({
    mutationFn: async ({ email, role }: { email: string; role: string }) => {
      const token = crypto.randomUUID();
      const { data, error } = await supabase
        .from('invitations')
        .insert({
          workspace_id: workspaceId,
          email,
          role: role as any,
          token,
          invited_by: (await supabase.auth.getUser()).data.user?.id!,
          status: 'pending'
        })
        .select()
        .single();
      
      if (error) throw error;
      return { ...data, link: `${window.location.origin}/join?token=${token}` };
    },
    onSuccess: () => {
      toast.success('Invitation sent successfully');
    },
    onError: (error) => {
      toast.error('Failed to send invitation');
      console.error(error);
    }
  });
}


// ===========================================
// Hooks
// ===========================================

export function useTeams() {
  const workspaceId = useWorkspaceId();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: teamKeys.list(workspaceId || ''),
    queryFn: () => fetchTeams(workspaceId!),
    enabled: !!workspaceId,
  });

  // Realtime subscription
  useEffect(() => {
    if (!workspaceId) return;

    const channel = supabase
      .channel('teams-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'teams',
          filter: `workspace_id=eq.${workspaceId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: teamKeys.list(workspaceId) });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [workspaceId, queryClient]);

  return {
    teams: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useWorkspaceMembers() {
  const workspaceId = useWorkspaceId();
  
  const query = useQuery({
    queryKey: teamKeys.workspaceMembers(workspaceId || ''),
    queryFn: () => fetchWorkspaceMembers(workspaceId!),
    enabled: !!workspaceId,
  });
  
  return {
    members: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch
  };
}

// ===========================================
// Mutations
// ===========================================

export function useCreateTeam() {
  const queryClient = useQueryClient();
  const workspaceId = useWorkspaceId();

  return useMutation({
    mutationFn: async (input: CreateTeamInput) => {
      const { data, error } = await supabase
        .from('teams')
        .insert({
          ...input,
          workspace_id: workspaceId // Ensure workspace_id is set
        })
        .select()
        .single();

      if (error) throw error;
      return mapDbRowToTeam(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.list(workspaceId || '') });
      toast.success('Team created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create team');
      console.error(error);
    },
  });
}

export function useUpdateTeam() {
  const queryClient = useQueryClient();
  const workspaceId = useWorkspaceId();

  return useMutation({
    mutationFn: async ({ id, ...input }: UpdateTeamInput & { id: string }) => {
      const { data, error } = await supabase
        .from('teams')
        .update(input)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return mapDbRowToTeam(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.list(workspaceId || '') });
      toast.success('Team updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update team');
      console.error(error);
    },
  });
}

export function useDeleteTeam() {
  const queryClient = useQueryClient();
  const workspaceId = useWorkspaceId();

  return useMutation({
    mutationFn: async (id: string) => {
      // Soft delete
      const { error } = await supabase
        .from('teams')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.list(workspaceId || '') });
      toast.success('Team deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete team');
      console.error(error);
    },
  });
}

export function useAddTeamMember() {
  const queryClient = useQueryClient();
  const workspaceId = useWorkspaceId();

  return useMutation({
    mutationFn: async (input: AddTeamMemberInput) => {
      const { data, error } = await supabase
        .from('team_members')
        .insert(input)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.list(workspaceId || '') });
      toast.success('Member added to team');
    },
    onError: (error) => {
      toast.error('Failed to add member');
      console.error(error);
    }
  });
}
