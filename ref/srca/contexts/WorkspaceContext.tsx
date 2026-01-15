import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/database.types';

// Types from database
type Workspace = Database['public']['Tables']['workspaces']['Row'];
type WorkspaceMember = Database['public']['Tables']['workspace_members']['Row'];

interface WorkspaceContextType {
  // Current workspace
  currentWorkspace: Workspace | null;
  workspaceId: string | null;
  
  // All user's workspaces
  workspaces: Workspace[];
  
  // Loading states
  isLoading: boolean;
  isInitialized: boolean;
  
  // Actions
  switchWorkspace: (workspaceId: string) => Promise<void>;
  refreshWorkspaces: () => Promise<void>;
  
  // User's role in current workspace
  userRole: string | null;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

const WORKSPACE_STORAGE_KEY = 'ninjawy_current_workspace';

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace | null>(null);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  // Fetch user's workspaces
  const fetchWorkspaces = useCallback(async (userId: string) => {
    try {
      // Get workspaces via user_roles which contains the role info
      const { data: roles, error: rolesError } = await supabase
        .from('user_roles')
        .select(`
          workspace_id,
          role,
          workspaces (*)
        `)
        .eq('user_id', userId);

      if (rolesError) {
        console.error('Error fetching user roles:', rolesError);
        return [];
      }

      const workspaceList = roles
        ?.map((r: any) => r.workspaces)
        .filter(Boolean) as Workspace[];

      return workspaceList || [];
    } catch (error) {
      console.error('Error in fetchWorkspaces:', error);
      return [];
    }
  }, []);

  // Get user's role in a workspace
  const fetchUserRole = useCallback(async (userId: string, workspaceId: string) => {
    try {
      const { data, error } = await supabase
        .from('workspace_members')
        .select('role')
        .eq('user_id', userId)
        .eq('workspace_id', workspaceId)
        .eq('status', 'active')
        .single();

      if (error) throw error;
      return data?.role || null;
    } catch (error) {
      console.error('Error fetching user role:', error);
      return null;
    }
  }, []);

  // Switch to a different workspace
  const switchWorkspace = useCallback(async (workspaceId: string) => {
    setIsLoading(true);
    try {
      const workspace = workspaces.find(w => w.id === workspaceId);
      if (workspace) {
        setCurrentWorkspace(workspace);
        localStorage.setItem(WORKSPACE_STORAGE_KEY, workspaceId);
        
        // Get user's role in this workspace
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const role = await fetchUserRole(user.id, workspaceId);
          setUserRole(role);
        }
      }
    } catch (error) {
      console.error('Error switching workspace:', error);
    } finally {
      setIsLoading(false);
    }
  }, [workspaces, fetchUserRole]);

  // Refresh workspaces list
  const refreshWorkspaces = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const workspaceList = await fetchWorkspaces(user.id);
      setWorkspaces(workspaceList);
    }
  }, [fetchWorkspaces]);

  // Initialize on mount
  useEffect(() => {
    const initialize = async () => {
      setIsLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          setIsLoading(false);
          setIsInitialized(true);
          return;
        }

        // Fetch all workspaces
        const workspaceList = await fetchWorkspaces(user.id);
        setWorkspaces(workspaceList);

        if (workspaceList.length > 0) {
          // Try to restore last used workspace
          const savedWorkspaceId = localStorage.getItem(WORKSPACE_STORAGE_KEY);
          const savedWorkspace = workspaceList.find(w => w.id === savedWorkspaceId);
          
          // Use saved workspace or default to first one
          const targetWorkspace = savedWorkspace || workspaceList[0];
          setCurrentWorkspace(targetWorkspace);
          localStorage.setItem(WORKSPACE_STORAGE_KEY, targetWorkspace.id);
          
          // Get user's role
          const role = await fetchUserRole(user.id, targetWorkspace.id);
          setUserRole(role);
        }
      } catch (error) {
        console.error('Error initializing workspace context:', error);
      } finally {
        setIsLoading(false);
        setIsInitialized(true);
      }
    };

    initialize();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const workspaceList = await fetchWorkspaces(session.user.id);
        setWorkspaces(workspaceList);
        
        if (workspaceList.length > 0) {
          const savedWorkspaceId = localStorage.getItem(WORKSPACE_STORAGE_KEY);
          const savedWorkspace = workspaceList.find(w => w.id === savedWorkspaceId);
          const targetWorkspace = savedWorkspace || workspaceList[0];
          setCurrentWorkspace(targetWorkspace);
          
          const role = await fetchUserRole(session.user.id, targetWorkspace.id);
          setUserRole(role);
        }
      } else if (event === 'SIGNED_OUT') {
        setCurrentWorkspace(null);
        setWorkspaces([]);
        setUserRole(null);
        localStorage.removeItem(WORKSPACE_STORAGE_KEY);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchWorkspaces, fetchUserRole]);

  const value: WorkspaceContextType = {
    currentWorkspace,
    workspaceId: currentWorkspace?.id || null,
    workspaces,
    isLoading,
    isInitialized,
    switchWorkspace,
    refreshWorkspaces,
    userRole,
  };

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

// Hook to use workspace context
export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (context === undefined) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}

// Hook to get just the workspace ID (for queries)
export function useWorkspaceId() {
  const { workspaceId } = useWorkspace();
  return workspaceId;
}

export default WorkspaceContext;
