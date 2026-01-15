import { useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { Task, CreateTaskInput, UpdateTaskInput, mapDbRowToTask } from '@/types/task';
import { toast } from 'sonner';

// Query key factory
export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (workspaceId: string, filters?: TaskFilters) => 
    [...taskKeys.lists(), workspaceId, filters] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
};

export interface TaskFilters {
  projectId?: string;
  assigneeId?: string;
  statusId?: string;
  priorityId?: string;
  parentId?: string | null;
  search?: string;
}

// Fetch tasks for a workspace
async function fetchTasks(workspaceId: string, filters?: TaskFilters): Promise<Task[]> {
  if (!workspaceId) return [];

  let query = supabase
    .from('tasks')
    .select(`
      *,
      workspace_task_statuses!status_id (id, name, color, icon, is_completed, is_cancelled, position),
      workspace_task_priorities!priority_id (id, name, color, icon, weight, position),
      projects!project_id (id, name, icon)
    `)
    .eq('workspace_id', workspaceId)
    .is('deleted_at', null)
    .order('position', { ascending: true })
    .order('created_at', { ascending: false });

  // Apply filters
  if (filters?.projectId) {
    query = query.eq('project_id', filters.projectId);
  }
  if (filters?.assigneeId) {
    query = query.eq('assignee_id', filters.assigneeId);
  }
  if (filters?.statusId) {
    query = query.eq('status_id', filters.statusId);
  }
  if (filters?.priorityId) {
    query = query.eq('priority_id', filters.priorityId);
  }
  if (filters?.parentId !== undefined) {
    if (filters.parentId === null) {
      query = query.is('parent_id', null);
    } else {
      query = query.eq('parent_id', filters.parentId);
    }
  }
  if (filters?.search) {
    query = query.ilike('title', `%${filters.search}%`);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data || []).map((row: any) => {
    const statusName = row.workspace_task_statuses?.name;
    const priorityName = row.workspace_task_priorities?.name;
    const projectName = row.projects?.name;
    
    return {
      ...mapDbRowToTask(row, statusName, priorityName, projectName),
      status_obj: row.workspace_task_statuses,
      priority_obj: row.workspace_task_priorities,
    };
  });
}

// Main hook
export function useTasks(filters?: TaskFilters) {
  const workspaceId = useWorkspaceId();
  const queryClient = useQueryClient();

  // Query
  const query = useQuery({
    queryKey: taskKeys.list(workspaceId || '', filters),
    queryFn: () => fetchTasks(workspaceId!, filters),
    enabled: !!workspaceId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  // Realtime subscription
  useEffect(() => {
    if (!workspaceId) return;

    const channel = supabase
      .channel(`tasks-${workspaceId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `workspace_id=eq.${workspaceId}`
        },
        () => {
          // Invalidate queries to refetch
          queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [workspaceId, queryClient]);

  return {
    tasks: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

// Create task mutation
export function useCreateTask() {
  const workspaceId = useWorkspaceId();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (task: Omit<CreateTaskInput, 'workspace_id'>) => {
      if (!workspaceId) throw new Error('No workspace selected');

      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      const dbTask = {
        workspace_id: workspaceId,
        title: task.title,
        description: task.description || null,
        project_id: task.project_id || null,
        phase_id: task.phase_id || null,
        status_id: task.status_id || null,
        priority_id: task.priority_id || null,
        assignee_id: task.assignee_id || null,
        reporter_id: task.reporter_id || user.id,
        start_date: task.start_date || null,
        due_date: task.due_date || null,
        estimated_hours: task.estimated_hours || null,
        parent_id: task.parent_id || null,
        position: task.position || 0,
        cover_image_url: task.cover_image_url || null,
        custom_fields: task.custom_fields || {},
        created_by: user.id,
      };

      const { data, error } = await supabase
        .from('tasks')
        .insert(dbTask)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.success('Task created');
    },
    onError: (error: any) => {
      toast.error(`Failed to create task: ${error.message}`);
    },
  });
}

// Update task mutation
export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: UpdateTaskInput }) => {
      const { data, error } = await supabase
        .from('tasks')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.success('Task updated');
    },
    onError: (error: any) => {
      toast.error(`Failed to update task: ${error.message}`);
    },
  });
}

// Update task status (for Kanban drag & drop)
export function useUpdateTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, statusId, position }: { id: string; statusId: string; position?: number }) => {
      const updateData: any = {
        status_id: statusId,
        updated_at: new Date().toISOString(),
      };
      if (position !== undefined) {
        updateData.position = position;
      }

      const { error } = await supabase
        .from('tasks')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
    onError: (error: any) => {
      toast.error(`Failed to update task status: ${error.message}`);
    },
  });
}

// Delete task mutation (soft delete)
export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const user = (await supabase.auth.getUser()).data.user;
      
      const { error } = await supabase
        .from('tasks')
        .update({
          deleted_at: new Date().toISOString(),
          deleted_by: user?.id,
        })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.success('Task deleted');
    },
    onError: (error: any) => {
      toast.error(`Failed to delete task: ${error.message}`);
    },
  });
}

// Get single task
export function useTask(id: string | null | undefined) {
  const workspaceId = useWorkspaceId();

  return useQuery({
    queryKey: taskKeys.detail(id || ''),
    queryFn: async () => {
      if (!id) return null;

      const { data, error } = await supabase
        .from('tasks')
        .select(`
          *,
          workspace_task_statuses!status_id (id, name, color, icon, is_completed, is_cancelled, position),
          workspace_task_priorities!priority_id (id, name, color, icon, weight, position),
          projects!project_id (id, name, icon)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;

      const statusName = (data as any).workspace_task_statuses?.name;
      const priorityName = (data as any).workspace_task_priorities?.name;
      const projectName = (data as any).projects?.name;

      return {
        ...mapDbRowToTask(data, statusName, priorityName, projectName),
        status_obj: (data as any).workspace_task_statuses,
        priority_obj: (data as any).workspace_task_priorities,
      } as Task;
    },
    enabled: !!id && !!workspaceId,
  });
}

// Export legacy types for backward compatibility
export type { Task };
