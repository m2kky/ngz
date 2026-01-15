import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { 
  Project, 
  ProjectPhase, 
  ProjectMember,
  ProjectFile,
  CreateProjectInput, 
  UpdateProjectInput, 
  mapDbRowToProject 
} from '@/types/project';
import { toast } from 'sonner';

// ===========================================
// Query Key Factory
// ===========================================

export const projectKeys = {
  all: ['projects'] as const,
  lists: () => [...projectKeys.all, 'list'] as const,
  list: (workspaceId: string, filters?: ProjectFilters) => 
    [...projectKeys.lists(), workspaceId, filters] as const,
  details: () => [...projectKeys.all, 'detail'] as const,
  detail: (id: string) => [...projectKeys.details(), id] as const,
  phases: (projectId: string) => [...projectKeys.all, 'phases', projectId] as const,
  members: (projectId: string) => [...projectKeys.all, 'members', projectId] as const,
  files: (projectId: string) => [...projectKeys.all, 'files', projectId] as const,
};

// ===========================================
// Filter Interface
// ===========================================

export interface ProjectFilters {
  status?: string;
  clientId?: string;
  search?: string;
  isTemplate?: boolean;
}

// ===========================================
// Fetch Functions
// ===========================================

async function fetchProjects(workspaceId: string, filters?: ProjectFilters): Promise<Project[]> {
  let query = supabase
    .from('projects')
    .select(`
      *,
      clients!client_id (id, name)
    `)
    .eq('workspace_id', workspaceId)
    .is('deleted_at', null)
    .order('position', { ascending: true })
    .order('created_at', { ascending: false });

  // Apply filters
  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.clientId) {
    query = query.eq('client_id', filters.clientId);
  }
  if (filters?.isTemplate !== undefined) {
    query = query.eq('is_template', filters.isTemplate);
  }
  if (filters?.search) {
    query = query.ilike('name', `%${filters.search}%`);
  }

  const { data, error } = await query;

  if (error) throw error;

  return (data || []).map((row: any) => ({
    ...mapDbRowToProject(row, row.clients?.name),
    client_obj: row.clients,
  }));
}

async function fetchProject(id: string): Promise<Project | null> {
  const { data, error } = await supabase
    .from('projects')
    .select(`
      *,
      clients!client_id (id, name)
    `)
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return {
    ...mapDbRowToProject(data, data.clients?.name),
    client_obj: data.clients,
  };
}

async function fetchProjectPhases(projectId: string): Promise<ProjectPhase[]> {
  const { data, error } = await supabase
    .from('project_phases')
    .select('*')
    .eq('project_id', projectId)
    .order('position', { ascending: true });

  if (error) throw error;

  return (data || []).map((row: any) => ({
    ...row,
    progress: row.progress_percentage || 0,
  }));
}

async function fetchProjectMembers(projectId: string): Promise<ProjectMember[]> {
  const { data, error } = await supabase
    .from('project_members')
    .select(`
      *,
      profiles!user_id (id, full_name, avatar_url)
    `)
    .eq('project_id', projectId);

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

// ===========================================
// Main Hook - useProjects
// ===========================================

export function useProjects(filters?: ProjectFilters) {
  const workspaceId = useWorkspaceId();
  const queryClient = useQueryClient();

  // Query
  const query = useQuery({
    queryKey: projectKeys.list(workspaceId || '', filters),
    queryFn: () => fetchProjects(workspaceId!, filters),
    enabled: !!workspaceId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Realtime subscription
  useEffect(() => {
    if (!workspaceId) return;

    const channel = supabase
      .channel(`projects-${workspaceId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'projects',
          filter: `workspace_id=eq.${workspaceId}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [workspaceId, queryClient]);

  return {
    projects: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

// ===========================================
// Single Project Hook
// ===========================================

export function useProject(projectId: string | undefined) {
  return useQuery({
    queryKey: projectKeys.detail(projectId || ''),
    queryFn: () => fetchProject(projectId!),
    enabled: !!projectId,
  });
}

// ===========================================
// Project Phases Hook
// ===========================================

export function useProjectPhases(projectId: string | undefined) {
  return useQuery({
    queryKey: projectKeys.phases(projectId || ''),
    queryFn: () => fetchProjectPhases(projectId!),
    enabled: !!projectId,
  });
}

// ===========================================
// Project Members Hook
// ===========================================

export function useProjectMembers(projectId: string | undefined) {
  return useQuery({
    queryKey: projectKeys.members(projectId || ''),
    queryFn: () => fetchProjectMembers(projectId!),
    enabled: !!projectId,
  });
}

// ===========================================
// Mutations
// ===========================================

export function useCreateProject() {
  const workspaceId = useWorkspaceId();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (project: Omit<CreateProjectInput, 'workspace_id'>) => {
      if (!workspaceId) throw new Error('Workspace not found');

      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      const dbProject = {
        workspace_id: workspaceId,
        name: project.name,
        description: project.description,
        client_id: project.client_id,
        status: project.status || 'draft',
        visibility: project.visibility || 'team',
        start_date: project.start_date,
        end_date: project.end_date,
        budget: project.budget,
        currency: project.currency || 'USD',
        color: project.color || '#6366F1',
        icon: project.icon || 'folder',
        tags: project.tags,
        parent_id: project.parent_id,
        created_by: user.id,
      };

      const { data, error } = await supabase
        .from('projects')
        .insert(dbProject)
        .select(`
          *,
          clients!client_id (id, name)
        `)
        .single();

      if (error) throw error;
      return mapDbRowToProject(data, data.clients?.name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      toast.success('Project created successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to create project: ${error.message}`);
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: UpdateProjectInput }) => {
      const dbUpdates: any = {};
      
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.description !== undefined) dbUpdates.description = updates.description;
      if (updates.client_id !== undefined) dbUpdates.client_id = updates.client_id;
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (updates.visibility !== undefined) dbUpdates.visibility = updates.visibility;
      if (updates.start_date !== undefined) dbUpdates.start_date = updates.start_date;
      if (updates.end_date !== undefined) dbUpdates.end_date = updates.end_date;
      if (updates.budget !== undefined) dbUpdates.budget = updates.budget;
      if (updates.spent !== undefined) dbUpdates.spent = updates.spent;
      if (updates.currency !== undefined) dbUpdates.currency = updates.currency;
      if (updates.color !== undefined) dbUpdates.color = updates.color;
      if (updates.icon !== undefined) dbUpdates.icon = updates.icon;
      if (updates.cover_image_url !== undefined) dbUpdates.cover_image_url = updates.cover_image_url;
      if (updates.tags !== undefined) dbUpdates.tags = updates.tags;
      if (updates.progress_percentage !== undefined) dbUpdates.progress_percentage = updates.progress_percentage;

      const { error } = await supabase
        .from('projects')
        .update(dbUpdates)
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      toast.success('Project updated');
    },
    onError: (error: any) => {
      toast.error(`Failed to update project: ${error.message}`);
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const user = (await supabase.auth.getUser()).data.user;

      // Soft delete
      const { error } = await supabase
        .from('projects')
        .update({
          deleted_at: new Date().toISOString(),
          deleted_by: user?.id,
        })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      toast.success('Project deleted');
    },
    onError: (error: any) => {
      toast.error(`Failed to delete project: ${error.message}`);
    },
  });
}

// ===========================================
// Phase Mutations
// ===========================================

export function useCreatePhase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (phase: { 
      project_id: string; 
      name: string; 
      description?: string;
      start_date?: string;
      end_date?: string;
      color?: string;
    }) => {
      const user = (await supabase.auth.getUser()).data.user;

      const { data, error } = await supabase
        .from('project_phases')
        .insert({
          ...phase,
          status: 'not_started',
          created_by: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.phases(variables.project_id) });
      toast.success('Phase created');
    },
    onError: (error: any) => {
      toast.error(`Failed to create phase: ${error.message}`);
    },
  });
}

export function useUpdatePhase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, projectId, updates }: { 
      id: string; 
      projectId: string;
      updates: Partial<ProjectPhase> 
    }) => {
      const { error } = await supabase
        .from('project_phases')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.phases(variables.projectId) });
    },
  });
}

export function useDeletePhase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string; projectId: string }) => {
      const { error } = await supabase
        .from('project_phases')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.phases(variables.projectId) });
      toast.success('Phase deleted');
    },
  });
}
