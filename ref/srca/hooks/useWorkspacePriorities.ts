import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { Database } from '@/integrations/supabase/database.types';

type TaskPriority = Database['public']['Tables']['workspace_task_priorities']['Row'];

/**
 * Hook to fetch workspace-specific task priorities
 * These are customizable per workspace (e.g., "Urgent", "High", "Medium", "Low")
 */
export function useWorkspacePriorities() {
  const workspaceId = useWorkspaceId();

  return useQuery({
    queryKey: ['workspace-priorities', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];

      const { data, error } = await supabase
        .from('workspace_task_priorities')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('position', { ascending: true });

      if (error) throw error;
      return data as TaskPriority[];
    },
    enabled: !!workspaceId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Get priority by ID
 */
export function usePriorityById(priorityId: string | null | undefined) {
  const { data: priorities } = useWorkspacePriorities();
  
  if (!priorityId || !priorities) return null;
  return priorities.find(p => p.id === priorityId) || null;
}

/**
 * Get priority options for UI
 */
export function usePriorityOptions() {
  const { data: priorities, isLoading } = useWorkspacePriorities();

  const options = (priorities || []).map(priority => ({
    value: priority.id,
    label: priority.name,
    color: priority.color,
    icon: priority.icon,
  }));

  return { options, isLoading };
}

/**
 * Map legacy priority strings to priority IDs
 */
export function useLegacyPriorityMapping() {
  const { data: priorities } = useWorkspacePriorities();

  const mapping: Record<string, string> = {};
  
  if (priorities) {
    priorities.forEach(p => {
      const name = p.name.toLowerCase();
      if (name.includes('urgent')) mapping['urgent'] = p.id;
      else if (name.includes('high')) mapping['high'] = p.id;
      else if (name.includes('medium')) mapping['medium'] = p.id;
      else if (name.includes('low')) mapping['low'] = p.id;
    });
  }

  return mapping;
}
