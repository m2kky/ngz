import { Database } from '@/integrations/supabase/types';
import { Profile } from './profile';

// ===========================================
// Type aliases for Supabase operations
// ===========================================

export type TeamRow = Database['public']['Tables']['teams']['Row'];
export type TeamInsert = Database['public']['Tables']['teams']['Insert'];
export type TeamUpdate = Database['public']['Tables']['teams']['Update'];

export type TeamMemberRow = Database['public']['Tables']['team_members']['Row'];
export type TeamMemberInsert = Database['public']['Tables']['team_members']['Insert'];
export type TeamMemberUpdate = Database['public']['Tables']['team_members']['Update'];

export type WorkloadCapacityRow = Database['public']['Tables']['workload_capacity']['Row'];

// ===========================================
// Enums
// ===========================================

// Using string union for now as valid role/status might depend on context
export type TeamRole = 'lead' | 'member' | 'viewer'; 

// ===========================================
// Main Team Interface
// ===========================================

export interface Team {
  id: string;
  workspace_id: string;
  
  // Basic Info
  name: string;
  description?: string | null;
  color: string;
  icon: string;
  avatar_url?: string | null;
  
  // Settings
  settings?: any | null;
  
  // Hierarchy
  parent_id?: string | null;
  
  // Lead
  lead_id?: string | null;
  
  // Metadata
  created_at: string;
  updated_at: string;
  created_by?: string | null;
  deleted_at?: string | null;
  deleted_by?: string | null;
  
  // Joined Relations
  lead?: Profile | null;
  members?: TeamMember[];
  parent_team?: { id: string; name: string } | null;
  member_count?: number; 
}

// ===========================================
// Team Member Interface
// ===========================================

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  
  // Role in team
  role: string;
  
  // Status
  is_active: boolean;
  
  // Metadata
  joined_at: string;
  added_by?: string | null;
  
  // Joined Relations
  user?: Profile;
  team?: { id: string; name: string };
  
  // UI helper
  status: 'active' | 'inactive';
}

// ===========================================
// Workload Capacity Interface
// ===========================================

export interface WorkloadCapacity {
  id: string;
  workspace_id: string;
  user_id: string;
  
  // Time Period
  period_start: string;
  period_end: string;
  
  // Capacity Settings
  available_hours: number;
  
  // Daily breakdown
  daily_capacity?: Record<string, number> | null;
  
  // Allocated hours
  allocated_hours: number;
  
  // Time Off
  time_off_hours: number;
  time_off_reason?: string | null;
  
  // Notes
  notes?: string | null;
  
  // Metadata
  created_at: string;
  updated_at: string;
  updated_by?: string | null;
  
  // Joined Relations
  user?: Profile;
}

// ===========================================
// Input Types
// ===========================================

export interface CreateTeamInput {
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  lead_id?: string;
  parent_id?: string;
  workspace_id: string;
}

export interface UpdateTeamInput {
  name?: string;
  description?: string;
  color?: string;
  icon?: string;
  lead_id?: string;
  parent_id?: string;
}

export interface AddTeamMemberInput {
  team_id: string;
  user_id: string; // The profile ID
  role?: string;
}

// ===========================================
// Helper function to map DB row to Team
// ===========================================

export function mapDbRowToTeam(row: any): Team {
  return {
    id: row.id,
    workspace_id: row.workspace_id,
    name: row.name,
    description: row.description,
    color: row.color,
    icon: row.icon,
    avatar_url: row.avatar_url,
    settings: row.settings,
    parent_id: row.parent_id,
    lead_id: row.lead_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
    created_by: row.created_by,
    deleted_at: row.deleted_at,
    deleted_by: row.deleted_by,
    // Relationships
    lead: row.lead, // Assumes joined profile is mapped
    members: row.team_members?.map(mapDbRowToTeamMember),
    member_count: row.team_members?.length
    // Note: member_count might need aggregation query in reality
  };
}

export function mapDbRowToTeamMember(row: any): TeamMember {
  return {
    id: row.id,
    team_id: row.team_id,
    user_id: row.user_id,
    role: row.role,
    is_active: row.is_active,
    joined_at: row.joined_at,
    added_by: row.added_by,
    user: row.user || row.profiles, // Handle different join aliases
    status: row.is_active ? 'active' : 'inactive'
  };
}
