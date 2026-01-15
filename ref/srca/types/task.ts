import { Database } from '@/integrations/supabase/database.types';

// Database row types
export type TaskRow = Database['public']['Tables']['tasks']['Row'];
export type TaskInsert = Database['public']['Tables']['tasks']['Insert'];
export type TaskUpdate = Database['public']['Tables']['tasks']['Update'];

export type TaskStatusRow = Database['public']['Tables']['workspace_task_statuses']['Row'];
export type TaskPriorityRow = Database['public']['Tables']['workspace_task_priorities']['Row'];
export type TaskCommentRow = Database['public']['Tables']['task_comments']['Row'];
export type TaskAttachmentRow = Database['public']['Tables']['task_attachments']['Row'];
export type TaskChecklistItemRow = Database['public']['Tables']['task_checklist_items']['Row'];
export type TaskTagRow = Database['public']['Tables']['task_tags']['Row'];
export type TaskWatcherRow = Database['public']['Tables']['task_watchers']['Row'];
export type TaskTimeEntryRow = Database['public']['Tables']['task_time_entries']['Row'];

// Extended Task interface with relations
export interface Task {
  id: string;
  workspace_id: string;
  project_id?: string | null;
  phase_id?: string | null;
  
  // Basic Info
  title: string;
  description?: string | null;
  task_number?: number | null;
  
  // Status & Priority (DB references - UUIDs)
  status_id?: string | null;
  priority_id?: string | null;
  
  // Legacy fields for UI compatibility
  status: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  
  // Assignment
  assignee_id?: string | null;
  reporter_id?: string | null;
  assignees: string[]; // Legacy for UI - will be populated from assignee_id
  
  // Dates
  start_date?: string | null;
  due_date?: string | null;
  dueDate: string; // Legacy for UI
  completed_at?: string | null;
  
  // Time Tracking
  estimated_hours?: number | null;
  actual_hours?: number | null;
  
  // Progress
  progress_percentage?: number | null;
  
  // Hierarchy
  parent_id?: string | null;
  position?: number | null;
  
  // Relations
  related_client_id?: string | null;
  project: string; // Legacy for UI - project name
  
  // Content
  cover_image_url?: string | null;
  
  // Counts
  comments: number;
  attachments: number;
  comments_count?: number | null;
  attachments_count?: number | null;
  subtasks_count?: number | null;
  completed_subtasks_count?: number | null;
  checklist_items_count?: number | null;
  completed_checklist_items_count?: number | null;
  
  // Gamification
  xp_reward?: number;
  
  // Custom Fields
  custom_fields?: Record<string, any>;
  
  // Metadata
  created_at?: string;
  updated_at?: string;
  created_by?: string | null;
  
  // Soft Delete
  deleted_at?: string | null;
  deleted_by?: string | null;
  
  // Joined Relations (optional, populated when selecting with joins)
  status_obj?: TaskStatusRow;
  priority_obj?: TaskPriorityRow;
  tags?: TaskTagRow[];
  watchers?: TaskWatcherRow[];
  checklist_items?: TaskChecklistItemRow[];
}

// Task with all related data
export interface TaskWithRelations extends Task {
  status_obj: TaskStatusRow;
  priority_obj: TaskPriorityRow;
  project_obj?: {
    id: string;
    name: string;
    emoji?: string;
  };
  assignee?: {
    id: string;
    full_name: string;
    avatar_url?: string;
  };
  tags: Array<{
    id: string;
    tag: {
      id: string;
      name: string;
      color: string;
    };
  }>;
}

// For creating a new task
export interface CreateTaskInput {
  workspace_id: string;
  title: string;
  description?: string;
  project_id?: string;
  phase_id?: string;
  status_id?: string;
  priority_id?: string;
  assignee_id?: string;
  reporter_id?: string;
  start_date?: string;
  due_date?: string;
  estimated_hours?: number;
  parent_id?: string;
  position?: number;
  cover_image_url?: string;
  custom_fields?: Record<string, any>;
}

// For updating a task
export interface UpdateTaskInput {
  title?: string;
  description?: string;
  project_id?: string | null;
  phase_id?: string | null;
  status_id?: string | null;
  priority_id?: string | null;
  assignee_id?: string | null;
  reporter_id?: string | null;
  start_date?: string | null;
  due_date?: string | null;
  completed_at?: string | null;
  estimated_hours?: number | null;
  actual_hours?: number | null;
  progress_percentage?: number | null;
  parent_id?: string | null;
  position?: number | null;
  cover_image_url?: string | null;
  custom_fields?: Record<string, any>;
}

// Column definition for Kanban board
export interface TaskColumn {
  id: string;
  name: string;
  color: string;
  icon?: string;
  is_completed?: boolean;
  is_cancelled?: boolean;
}

// Helper function to map DB row to Task
export function mapDbRowToTask(row: TaskRow, statusName?: string, priorityName?: string, projectName?: string): Task {
  return {
    id: row.id,
    workspace_id: row.workspace_id,
    project_id: row.project_id,
    phase_id: row.phase_id,
    title: row.title,
    description: row.description,
    task_number: row.task_number,
    status_id: row.status_id,
    priority_id: row.priority_id,
    // Legacy mapping
    status: statusName || 'todo',
    priority: (priorityName?.toLowerCase() as 'low' | 'medium' | 'high' | 'urgent') || 'medium',
    assignee_id: row.assignee_id,
    reporter_id: row.reporter_id,
    assignees: row.assignee_id ? [row.assignee_id] : [],
    start_date: row.start_date,
    due_date: row.due_date,
    dueDate: row.due_date || '',
    completed_at: row.completed_at,
    estimated_hours: row.estimated_hours,
    actual_hours: row.actual_hours,
    progress_percentage: row.progress_percentage,
    parent_id: row.parent_id,
    position: row.position,
    related_client_id: row.related_client_id,
    project: projectName || '',
    cover_image_url: row.cover_image_url,
    comments: row.comments_count || 0,
    attachments: row.attachments_count || 0,
    comments_count: row.comments_count,
    attachments_count: row.attachments_count,
    subtasks_count: row.subtasks_count,
    completed_subtasks_count: row.completed_subtasks_count,
    checklist_items_count: row.checklist_items_count,
    completed_checklist_items_count: row.completed_checklist_items_count,
    custom_fields: row.custom_fields as Record<string, any> || {},
    created_at: row.created_at,
    updated_at: row.updated_at,
    created_by: row.created_by,
    deleted_at: row.deleted_at,
    deleted_by: row.deleted_by,
  };
}
