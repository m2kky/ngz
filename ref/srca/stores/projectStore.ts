import { create } from 'zustand';
import { supabase } from '@/integrations/supabase/client';
import { Project, CreateProjectInput, UpdateProjectInput, mapDbRowToProject } from '@/types/project';
import { toast } from 'sonner';

// ===========================================
// Filters Interface
// ===========================================

export interface ProjectFilters {
  status?: string;
  clientId?: string;
  search?: string;
  isTemplate?: boolean;
}

// ===========================================
// Store State Interface
// ===========================================

interface ProjectState {
  projects: Project[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchProjects: (workspaceId: string, filters?: ProjectFilters) => Promise<void>;
  addProject: (workspaceId: string, project: Omit<CreateProjectInput, 'workspace_id'>) => Promise<Project | null>;
  updateProject: (id: string, updates: UpdateProjectInput) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  updateProjectProgress: (id: string, progress: number) => Promise<void>;
}

// ===========================================
// Project Store
// ===========================================

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  isLoading: false,
  error: null,

  fetchProjects: async (workspaceId: string, filters?: ProjectFilters) => {
    if (!workspaceId) {
      console.warn('fetchProjects called without workspaceId');
      return;
    }
    
    set({ isLoading: true, error: null });
    try {
      // Build query with joins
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

      // Map database rows to Project interface
      const mappedProjects: Project[] = (data || []).map((row: any) => {
        const clientName = row.clients?.name;
        return {
          ...mapDbRowToProject(row, clientName),
          client_obj: row.clients,
        };
      });

      set({ projects: mappedProjects, isLoading: false });
    } catch (error: any) {
      console.error('Error fetching projects:', error);
      set({ error: error.message, isLoading: false });
      toast.error('Failed to load projects');
    }
  },

  addProject: async (workspaceId: string, project) => {
    if (!workspaceId) {
      toast.error('Workspace not found');
      return null;
    }
    
    set({ isLoading: true, error: null });
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error("User not authenticated");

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

      const newProject = mapDbRowToProject(data, data.clients?.name);

      // Add to store
      set((state) => ({
        projects: [newProject, ...state.projects],
        isLoading: false
      }));
      
      toast.success("Project created successfully");
      return newProject;
    } catch (error: any) {
      console.error('Error adding project:', error);
      set({ error: error.message, isLoading: false });
      toast.error(`Failed to create project: ${error.message}`);
      return null;
    }
  },

  updateProject: async (id, updates) => {
    try {
      // Optimistic UI update
      set((state) => ({
        projects: state.projects.map((p) => 
          p.id === id ? { ...p, ...updates } : p
        ),
      }));

      // Map updates to DB format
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
      if (updates.parent_id !== undefined) dbUpdates.parent_id = updates.parent_id;

      const { error } = await supabase
        .from('projects')
        .update(dbUpdates)
        .eq('id', id);

      if (error) throw error;
      toast.success("Project updated");
    } catch (error: any) {
      console.error('Error updating project:', error);
      toast.error("Failed to update project");
      // Revert by refetching - caller should handle this
    }
  },

  deleteProject: async (id) => {
    try {
      // Optimistic removal
      const previousProjects = get().projects;
      set((state) => ({ 
        projects: state.projects.filter((p) => p.id !== id) 
      }));

      // Soft delete
      const user = (await supabase.auth.getUser()).data.user;
      const { error } = await supabase
        .from('projects')
        .update({ 
          deleted_at: new Date().toISOString(),
          deleted_by: user?.id 
        })
        .eq('id', id);

      if (error) throw error;
      toast.success("Project deleted");
    } catch (error: any) {
      console.error('Error deleting project:', error);
      toast.error("Failed to delete project");
      // Revert state would need previous projects
    }
  },

  updateProjectProgress: async (id: string, progress: number) => {
    try {
      // Optimistic update
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === id ? { ...p, progress_percentage: progress, progress } : p
        ),
      }));

      const { error } = await supabase
        .from('projects')
        .update({ progress_percentage: progress })
        .eq('id', id);

      if (error) throw error;
    } catch (error: any) {
      console.error('Error updating project progress:', error);
    }
  },
}));
