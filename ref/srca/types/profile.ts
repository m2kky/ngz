import { Database } from '@/integrations/supabase/types';

export type ProfileRow = Database['public']['Tables']['profiles']['Row'];
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

export interface Profile {
  id: string;
  email: string;
  full_name?: string | null;
  display_name?: string | null;
  avatar_url?: string | null;
  phone?: string | null;
  
  // Professional Info
  job_title?: string | null;
  department?: string | null;
  bio?: string | null;
  
  // Preferences
  preferences?: any | null;
  
  // Status
  is_online?: boolean | null;
  last_seen_at?: string | null;
  
  // Gamification
  current_level?: number | null;
  total_xp?: number | null;
  
  // Metadata
  created_at?: string;
  updated_at?: string;
  
  // Role in workspace (optional via join)
  role?: string;
  status?: string;
}

export function mapDbRowToProfile(row: any): Profile {
  return {
    id: row.id,
    email: row.email,
    full_name: row.full_name,
    display_name: row.display_name,
    avatar_url: row.avatar_url,
    phone: row.phone,
    job_title: row.job_title,
    department: row.department,
    bio: row.bio,
    preferences: row.preferences,
    is_online: row.is_online,
    last_seen_at: row.last_seen_at,
    current_level: row.current_level,
    total_xp: row.total_xp,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}
