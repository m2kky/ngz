import { Database } from '@/integrations/supabase/types';

// ===========================================
// Type aliases for Supabase operations
// ===========================================

export type ProjectRow = Database['public']['Tables']['projects']['Row'];
export type ProjectInsert = Database['public']['Tables']['projects']['Insert'];
export type ProjectUpdate = Database['public']['Tables']['projects']['Update'];

export type ProjectMemberRow = Database['public']['Tables']['project_members']['Row'];
export type ProjectPhaseRow = Database['public']['Tables']['project_phases']['Row'];
export type ProjectFileRow = Database['public']['Tables']['project_files']['Row'];

// ===========================================
// Project Status & Visibility Enums
// ===========================================

export type ProjectStatus = 'draft' | 'planning' | 'active' | 'on_hold' | 'completed' | 'cancelled' | 'archived';
export type ProjectVisibility = 'private' | 'team' | 'workspace' | 'public';
export type PhaseStatus = 'not_started' | 'in_progress' | 'completed' | 'on_hold';

// ===========================================
// Main Project Interface  
// ===========================================

export interface Project {
  id: string;
  workspace_id: string;
  client_id?: string | null;
  
  // Basic Info
  name: string;
  code?: string | null;
  description?: string | null;
  cover_image_url?: string | null;
  color: string;
  icon?: string | null;
  
  // Status & Visibility
  status: ProjectStatus;
  visibility?: ProjectVisibility | null;
  
  // Timeline
  start_date?: string | null;
  end_date?: string | null;
  actual_start_date?: string | null;
  actual_end_date?: string | null;
  
  // Budget
  estimated_hours?: number | null;
  actual_hours?: number | null;
  budget?: number | null;
  spent?: number | null;
  currency?: string | null;
  
  // Progress
  progress_percentage?: number | null;
  tasks_count?: number | null;
  completed_tasks_count?: number | null;
  
  // Hierarchy
  parent_id?: string | null;
  position?: number | null;
  
  // Template
  is_template?: boolean | null;
  template_id?: string | null;
  
  // Settings & Data
  settings?: Record<string, any>;
  tags?: string[] | null;
  custom_fields?: Record<string, any>;
  
  // Metadata
  created_at?: string;
  updated_at?: string;
  created_by?: string | null;
  
  // Soft Delete
  deleted_at?: string | null;
  deleted_by?: string | null;

  // ========================================
  // Legacy fields for UI compatibility
  // ========================================
  emoji: string;
  client: string;
  team: string[];
  progress: number;
  tasksCompleted: number;
  totalTasks: number;
  dueDate: string;
  
  // Joined Relations (optional)
  phases?: ProjectPhase[];
  members?: ProjectMember[];
  files?: ProjectFile[];
  client_obj?: { id: string; name: string; } | null;
}

// ===========================================
// Project Phase / Milestone
// ===========================================

export interface ProjectPhase {
  id: string;
  project_id: string;
  
  // Basic Info
  name: string;
  description?: string | null;
  color?: string | null;
  
  // Status
  status: PhaseStatus;
  
  // Timeline
  start_date?: string | null;
  end_date?: string | null;
  actual_start_date?: string | null;
  actual_end_date?: string | null;
  
  // Progress
  progress_percentage?: number | null;
  
  // Order
  position: number;
  
  // Dependencies
  depends_on?: string | null;
  
  // Metadata
  created_at?: string;
  updated_at?: string;
  created_by?: string | null;
  
  // Legacy for UI
  progress: number;
  tasks_count?: number;
  completed_tasks_count?: number;
}

// ===========================================
// Project Member
// ===========================================

export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  
  // Role
  role: string;
  
  // Permissions
  can_edit: boolean;
  can_delete: boolean;
  can_manage_members: boolean;
  can_manage_tasks: boolean;
  
  // Notifications
  notify_on_updates: boolean;
  notify_on_tasks: boolean;
  notify_on_comments: boolean;
  
  // Metadata
  added_at?: string;
  added_by?: string | null;
  
  // Joined user info
  user?: {
    id: string;
    full_name?: string;
    avatar_url?: string;
    email?: string;
  };
}

// ===========================================
// Project File
// ===========================================

export interface ProjectFile {
  id: string;
  project_id: string;
  
  // File Info
  name: string;
  original_name: string;
  file_path: string;
  file_url: string;
  file_type?: string | null;
  mime_type?: string | null;
  file_size?: number | null;
  
  // Organization
  folder_path?: string | null;
  
  // Metadata
  description?: string | null;
  tags?: string[] | null;
  
  // Versioning
  version?: number | null;
  previous_version_id?: string | null;
  
  // Tracking
  download_count?: number | null;
  last_accessed_at?: string | null;
  
  // Metadata
  created_at?: string;
  uploaded_by?: string | null;
  
  // Soft Delete
  deleted_at?: string | null;
  deleted_by?: string | null;
}

// ===========================================
// Input Types for Create/Update
// ===========================================

export interface CreateProjectInput {
  workspace_id: string;
  name: string;
  description?: string;
  client_id?: string;
  status?: ProjectStatus;
  visibility?: ProjectVisibility;
  start_date?: string;
  end_date?: string;
  budget?: number;
  currency?: string;
  color?: string;
  icon?: string;
  tags?: string[];
  parent_id?: string;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
  client_id?: string;
  status?: ProjectStatus;
  visibility?: ProjectVisibility;
  start_date?: string;
  end_date?: string;
  budget?: number;
  spent?: number;
  currency?: string;
  color?: string;
  icon?: string;
  cover_image_url?: string;
  tags?: string[];
  progress_percentage?: number;
  parent_id?: string;
}

// ===========================================
// Helper function to map DB row to Project
// ===========================================

export function mapDbRowToProject(
  row: any,
  clientName?: string
): Project {
  return {
    // DB fields
    id: row.id,
    workspace_id: row.workspace_id,
    client_id: row.client_id,
    name: row.name,
    code: row.code,
    description: row.description,
    cover_image_url: row.cover_image_url,
    color: row.color || '#6366F1',
    icon: row.icon,
    status: row.status || 'draft',
    visibility: row.visibility,
    start_date: row.start_date,
    end_date: row.end_date,
    actual_start_date: row.actual_start_date,
    actual_end_date: row.actual_end_date,
    estimated_hours: row.estimated_hours,
    actual_hours: row.actual_hours,
    budget: row.budget,
    spent: row.spent,
    currency: row.currency,
    progress_percentage: row.progress_percentage,
    tasks_count: row.tasks_count,
    completed_tasks_count: row.completed_tasks_count,
    parent_id: row.parent_id,
    position: row.position,
    is_template: row.is_template,
    template_id: row.template_id,
    settings: row.settings,
    tags: row.tags,
    custom_fields: row.custom_fields,
    created_at: row.created_at,
    updated_at: row.updated_at,
    created_by: row.created_by,
    deleted_at: row.deleted_at,
    deleted_by: row.deleted_by,
    
    // Legacy fields for UI
    emoji: row.icon || '🚀',
    client: clientName || '',
    team: [], // Will be populated from project_members
    progress: row.progress_percentage || 0,
    tasksCompleted: row.completed_tasks_count || 0,
    totalTasks: row.tasks_count || 0,
    dueDate: row.end_date || '',
  };
}
