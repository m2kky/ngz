import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useWorkspace } from '@/hooks/useWorkspace';

// Temporary type until we generate types from schema
export type Task = {
  id: string;
  title: string;
  status: 'backlog' | 'in_progress' | 'internal_review' | 'client_review' | 'approved' | 'done' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  due_date: string | null;
  assignee_ids: string[];
  client_id: string | null;
  project_id: string | null;
  created_at: string;
  updated_at: string;
};

export function useTasks() {
  const { workspace } = useWorkspace();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTasks() {
      if (!workspace) return;

      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('tasks' as any)
          .select('*')
          .eq('workspace_id', workspace.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setTasks(data as Task[]);
      } catch (err: any) {
        console.error('Error fetching tasks:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchTasks();
  }, [workspace]);

  return { tasks, loading, error };
}
