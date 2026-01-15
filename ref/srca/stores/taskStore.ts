import { create } from 'zustand';
import { supabase } from '@/integrations/supabase/client';
import { Task, CreateTaskInput, UpdateTaskInput, mapDbRowToTask } from '@/types/task';
import { toast } from 'sonner';

interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchTasks: (workspaceId: string, filters?: TaskFilters) => Promise<void>;
  addTask: (workspaceId: string, task: CreateTaskInput) => Promise<Task | null>;
  updateTask: (id: string, updates: UpdateTaskInput) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  updateTaskStatus: (id: string, statusId: string) => Promise<void>;
  updateTaskPriority: (id: string, priorityId: string) => Promise<void>;
  updateTaskPosition: (id: string, statusId: string, position: number) => Promise<void>;
  clearTasks: () => void;
}

interface TaskFilters {
  projectId?: string;
  assigneeId?: string;
  statusId?: string;
  priorityId?: string;
  parentId?: string | null;
  search?: string;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,

  fetchTasks: async (workspaceId: string, filters?: TaskFilters) => {
    if (!workspaceId) {
      console.warn('fetchTasks called without workspaceId');
      return;
    }
    
    set({ isLoading: true, error: null });
    try {
      // Build query with joins for status and priority names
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

      // Map database rows to Task interface
      const mappedTasks: Task[] = (data || []).map((row: any) => {
        const statusName = row.workspace_task_statuses?.name;
        const priorityName = row.workspace_task_priorities?.name;
        const projectName = row.projects?.name;
        
        return {
          ...mapDbRowToTask(row, statusName, priorityName, projectName),
          status_obj: row.workspace_task_statuses,
          priority_obj: row.workspace_task_priorities,
        };
      });

      set({ tasks: mappedTasks, isLoading: false });
    } catch (error: any) {
      console.error('Error fetching tasks:', error);
      set({ error: error.message, isLoading: false });
      toast.error('Failed to load tasks');
    }
  },

  addTask: async (workspaceId: string, task: CreateTaskInput) => {
    if (!workspaceId) {
      toast.error('No workspace selected');
      return null;
    }
    
    set({ isLoading: true, error: null });
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error("User not authenticated");

      // Prepare task data for database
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
        .select(`
          *,
          workspace_task_statuses!status_id (id, name, color, icon, is_completed, is_cancelled, position),
          workspace_task_priorities!priority_id (id, name, color, icon, weight, position),
          projects!project_id (id, name, icon)
        `)
        .single();

      if (error) throw error;

      const statusName = (data as any).workspace_task_statuses?.name;
      const priorityName = (data as any).workspace_task_priorities?.name;
      const projectName = (data as any).projects?.name;

      const newTask: Task = {
        ...mapDbRowToTask(data, statusName, priorityName, projectName),
        status_obj: (data as any).workspace_task_statuses,
        priority_obj: (data as any).workspace_task_priorities,
      };

      set((state) => ({
        tasks: [newTask, ...state.tasks],
        isLoading: false
      }));
      
      toast.success("Task created");
      return newTask;
    } catch (error: any) {
      console.error('Error adding task:', error);
      set({ error: error.message, isLoading: false });
      toast.error(`Failed to add task: ${error.message}`);
      return null;
    }
  },

  updateTask: async (id: string, updates: UpdateTaskInput) => {
    try {
      // Optimistic update
      set((state) => ({
        tasks: state.tasks.map((t) => 
          t.id === id ? { ...t, ...updates } : t
        ),
      }));

      const { error } = await supabase
        .from('tasks')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;
      
      toast.success("Task updated");
    } catch (error: any) {
      console.error('Error updating task:', error);
      toast.error("Failed to update task");
      // Revert optimistic update by refetching
      const task = get().tasks.find(t => t.id === id);
      if (task) {
        get().fetchTasks(task.workspace_id);
      }
    }
  },

  updateTaskStatus: async (id: string, statusId: string) => {
    try {
      // Find the task
      const task = get().tasks.find(t => t.id === id);
      if (!task) return;

      // Optimistic update
      set((state) => ({
        tasks: state.tasks.map((t) => 
          t.id === id ? { ...t, status_id: statusId } : t
        ),
      }));

      const { error } = await supabase
        .from('tasks')
        .update({ 
          status_id: statusId,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;
      
      // Refetch to get updated status_obj
      get().fetchTasks(task.workspace_id);
    } catch (error: any) {
      console.error('Error updating task status:', error);
      toast.error("Failed to update task status");
      const task = get().tasks.find(t => t.id === id);
      if (task) {
        get().fetchTasks(task.workspace_id);
      }
    }
  },

  updateTaskPriority: async (id: string, priorityId: string) => {
    try {
      const task = get().tasks.find(t => t.id === id);
      if (!task) return;

      set((state) => ({
        tasks: state.tasks.map((t) => 
          t.id === id ? { ...t, priority_id: priorityId } : t
        ),
      }));

      const { error } = await supabase
        .from('tasks')
        .update({ 
          priority_id: priorityId,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;
      
      get().fetchTasks(task.workspace_id);
    } catch (error: any) {
      console.error('Error updating task priority:', error);
      toast.error("Failed to update task priority");
      const task = get().tasks.find(t => t.id === id);
      if (task) {
        get().fetchTasks(task.workspace_id);
      }
    }
  },

  updateTaskPosition: async (id: string, statusId: string, position: number) => {
    try {
      const task = get().tasks.find(t => t.id === id);
      if (!task) return;

      const { error } = await supabase
        .from('tasks')
        .update({ 
          status_id: statusId,
          position: position,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;
      
      // Refetch to get proper ordering
      get().fetchTasks(task.workspace_id);
    } catch (error: any) {
      console.error('Error updating task position:', error);
      toast.error("Failed to update task position");
    }
  },

  deleteTask: async (id: string) => {
    try {
      const task = get().tasks.find(t => t.id === id);
      
      // Optimistic update
      set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));

      // Soft delete
      const { error } = await supabase
        .from('tasks')
        .update({ 
          deleted_at: new Date().toISOString(),
          deleted_by: (await supabase.auth.getUser()).data.user?.id,
        })
        .eq('id', id);

      if (error) throw error;
      
      toast.success("Task deleted");
    } catch (error: any) {
      console.error('Error deleting task:', error);
      toast.error("Failed to delete task");
      // Refetch on error
      const task = get().tasks.find(t => t.id === id);
      if (task) {
        get().fetchTasks(task.workspace_id);
      }
    }
  },

  clearTasks: () => {
    set({ tasks: [], error: null });
  },
}));
