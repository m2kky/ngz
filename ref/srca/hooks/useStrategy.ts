import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { toast } from 'sonner';
import { 
  Strategy, 
  StrategySection, 
  CreateStrategyInput, 
  UpdateStrategyInput,
  mapDbRowToStrategy,
  mapDbRowToStrategySection
} from '@/types/strategy';

// ===========================================
// Query Keys
// ===========================================

export const strategyKeys = {
  all: ['strategies'] as const,
  lists: () => [...strategyKeys.all, 'list'] as const,
  list: (workspaceId: string) => [...strategyKeys.lists(), workspaceId] as const,
  details: () => [...strategyKeys.all, 'detail'] as const,
  detail: (id: string) => [...strategyKeys.details(), id] as const,
  sections: (strategyId: string) => [...strategyKeys.detail(strategyId), 'sections'] as const,
};

// ===========================================
// Fetch Functions
// ===========================================

async function fetchStrategies(workspaceId: string): Promise<Strategy[]> {
  const { data, error } = await supabase
    .from('strategies')
    .select(`
      *,
      creator:created_by (id, full_name, avatar_url)
    `)
    .eq('workspace_id', workspaceId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map(mapDbRowToStrategy);
}

async function fetchStrategy(id: string): Promise<Strategy | null> {
  const { data, error } = await supabase
    .from('strategies')
    .select(`
      *,
      creator:created_by (id, full_name, avatar_url),
      strategy_sections (*)
    `)
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return mapDbRowToStrategy(data);
}

async function fetchStrategySections(strategyId: string): Promise<StrategySection[]> {
  const { data, error } = await supabase
    .from('strategy_sections')
    .select('*')
    .eq('strategy_id', strategyId)
    .order('position', { ascending: true });

  if (error) throw error;
  return (data || []).map(mapDbRowToStrategySection);
}

// ===========================================
// Hooks
// ===========================================

export function useStrategies() {
  const workspaceId = useWorkspaceId();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: strategyKeys.list(workspaceId || ''),
    queryFn: () => fetchStrategies(workspaceId!),
    enabled: !!workspaceId,
  });

  // Realtime subscription
  useEffect(() => {
    if (!workspaceId) return;

    const channel = supabase
      .channel('strategies-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'strategies',
          filter: `workspace_id=eq.${workspaceId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: strategyKeys.list(workspaceId) });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [workspaceId, queryClient]);

  return {
    strategies: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useStrategy(strategyId: string | undefined) {
  const query = useQuery({
    queryKey: strategyKeys.detail(strategyId || ''),
    queryFn: () => fetchStrategy(strategyId!),
    enabled: !!strategyId,
  });
  
  return {
    strategy: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch
  };
}

export function useStrategySections(strategyId: string | undefined) {
  return useQuery({
    queryKey: strategyKeys.sections(strategyId || ''),
    queryFn: () => fetchStrategySections(strategyId!),
    enabled: !!strategyId,
  });
}

// ===========================================
// Mutations
// ===========================================

export function useCreateStrategy() {
  const queryClient = useQueryClient();
  const workspaceId = useWorkspaceId();

  return useMutation({
    mutationFn: async (input: ExtendedCreateStrategyInput) => {
      // workspaceId from context overrides input if present, but input should have it
      const actualWorkspaceId = workspaceId || input.workspace_id;
      if (!actualWorkspaceId) throw new Error('Workspace ID required');
      
      const user = (await supabase.auth.getUser()).data.user;

      // 1. Insert Strategy Record
      const { data: strategyData, error: strategyError } = await supabase
        .from('strategies')
        .insert({
          title: input.title,
          description: input.description,
          client_id: input.client_id,
          period_start: input.period_start,
          period_end: input.period_end,
          workspace_id: actualWorkspaceId,
          created_by: user?.id,
          status: 'draft',
          version: 1,
          is_latest: true,
          // Map legacy/UI fields to new schema if needed or store in description/tags
          // For now, we only map the core fields defined in the schema
        })
        .select()
        .single();

      if (strategyError) throw strategyError;
      
      // 2. Prepare Sections with Structured Data
      const sections = [
        {
          type: 'situation',
          title: 'Situation Analysis',
          data: {
            swot: input.swot,
            competitors: input.competitors,
          }
        },
        {
          type: 'objectives',
          title: 'Objectives',
          data: {
            objectives: input.objectives,
            kpis: input.kpis,
          }
        },
        {
          type: 'strategy',
          title: 'Strategy',
          data: {
            segmentation: input.segmentation,
            targeting: input.targeting,
            positioning: input.positioning,
            personas: input.personas,
          }
        },
        {
          type: 'tactics',
          title: 'Tactics',
          data: {
            marketing_mix: input.marketing_mix,
          }
        },
        {
          type: 'actions', // Note: Schema enum says 'actions', verify consistency
          title: 'Action',
          data: {
            action_plan: input.action_plan,
          }
        },
        {
          type: 'control',
          title: 'Control',
          data: {
            control: input.control,
          }
        }
      ];

      const sectionInserts = sections.map((section, index) => ({
        strategy_id: strategyData.id,
        section_type: section.type as any, // Cast to enum
        position: index,
        title: section.title,
        content: '', // Can be used for rich text summary
        structured_data: section.data, // Store wizard data here
        is_completed: false
      }));
      
      const { error: sectionsError } = await supabase
        .from('strategy_sections')
        .insert(sectionInserts);

      if (sectionsError) {
        // Optional: Delete strategy if sections fail? Or just warn.
        console.error('Failed to create sections:', sectionsError);
        toast.error('Strategy created but sections failed to save.');
      }
      
      return mapDbRowToStrategy(strategyData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: strategyKeys.list(workspaceId || '') });
      toast.success('Strategy created successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to create strategy: ${error.message}`);
    }
  });
}

export function useUpdateStrategy() {
  const queryClient = useQueryClient();
  const workspaceId = useWorkspaceId();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: UpdateStrategyInput }) => {
      const { data, error } = await supabase
        .from('strategies')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
        
      if (error) throw error;
      return mapDbRowToStrategy(data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: strategyKeys.list(workspaceId || '') });
      queryClient.invalidateQueries({ queryKey: strategyKeys.detail(data.id) });
      toast.success('Strategy updated');
    },
    onError: (error: any) => {
      toast.error('Failed to update strategy');
    }
  });
}

export function useUpdateSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      id, 
      content, 
      content_html,
      is_completed 
    }: { 
      id: string; 
      content?: string; 
      content_html?: string;
      is_completed?: boolean;
    }) => {
      const updates: any = {};
      if (content !== undefined) updates.content = content;
      if (content_html !== undefined) updates.content_html = content_html;
      if (is_completed !== undefined) {
        updates.is_completed = is_completed;
        if (is_completed) {
            updates.completed_at = new Date().toISOString();
            const user = (await supabase.auth.getUser()).data.user;
            updates.completed_by = user?.id;
        } else {
            updates.completed_at = null;
            updates.completed_by = null;
        }
      }

      const { data, error } = await supabase
        .from('strategy_sections')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return mapDbRowToStrategySection(data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: strategyKeys.sections(data.strategy_id) });
      queryClient.invalidateQueries({ queryKey: strategyKeys.detail(data.strategy_id) }); // To update completion status on parent maybe
      toast.success('Section updated');
    },
    onError: (error: any) => {
      toast.error('Failed to save section');
    }
  });
}
