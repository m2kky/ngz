import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { Database } from '@/integrations/supabase/database.types';

type TaskStatus = Database['public']['Tables']['workspace_task_statuses']['Row'];

/**
 * Hook to fetch workspace-specific task statuses
 * These are customizable per workspace (e.g., "To Do", "In Progress", "Done")
 */
export function useWorkspaceStatuses() {
  const workspaceId = useWorkspaceId();

  return useQuery({
    queryKey: ['workspace-statuses', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];

      const { data, error } = await supabase
        .from('workspace_task_statuses')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('position', { ascending: true });

      if (error) throw error;
      return data as TaskStatus[];
    },
    enabled: !!workspaceId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Get status by ID
 */
export function useStatusById(statusId: string | null | undefined) {
  const { data: statuses } = useWorkspaceStatuses();
  
  if (!statusId || !statuses) return null;
  return statuses.find(s => s.id === statusId) || null;
}

/**
 * Get default status options for UI (mapped to standard names)
 */
export function useStatusOptions() {
  const { data: statuses, isLoading } = useWorkspaceStatuses();

  const options = (statuses || []).map(status => ({
    value: status.id,
    label: status.name,
    color: status.color,
    icon: status.icon,
  }));

  return { options, isLoading };
}
