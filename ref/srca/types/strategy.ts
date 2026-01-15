import { Database } from '@/integrations/supabase/types';
import { Profile } from './profile';
import { ClientRow } from './client'; // We will need client types

export type StrategyRow = Database['public']['Tables']['strategies']['Row'];
export type StrategyInsert = Database['public']['Tables']['strategies']['Insert'];
export type StrategyUpdate = Database['public']['Tables']['strategies']['Update'];

export type StrategySectionRow = Database['public']['Tables']['strategy_sections']['Row'];
export type StrategySectionInsert = Database['public']['Tables']['strategy_sections']['Insert'];
export type StrategySectionUpdate = Database['public']['Tables']['strategy_sections']['Update'];

// Using enum from DB but as union type for easier usage
export type StrategySectionType = 'situation' | 'objectives' | 'strategy' | 'tactics' | 'actions' | 'control';

export interface Strategy {
  id: string;
  workspace_id: string;
  client_id?: string | null;
  
  title: string;
  description?: string | null;
  cover_image_url?: string | null;
  
  period_start?: string | null;
  period_end?: string | null;
  
  status: string;
  
  version: number;
  is_latest: boolean;
  parent_version_id?: string | null;
  
  approved_at?: string | null;
  approved_by?: string | null;
  
  is_shared_with_client: boolean;
  client_view_token?: string | null;
  client_last_viewed_at?: string | null;
  
  executive_summary?: string | null;
  
  sections_completed?: Record<StrategySectionType, boolean> | null;
  
  tags?: string[] | null;
  
  created_at: string;
  updated_at: string;
  created_by?: string | null;
  deleted_at?: string | null;
  
  // Relations
  client?: any | null; // Placeholder until client type created
  sections?: StrategySection[];
  creator?: Profile;
}

export interface StrategySection {
  id: string;
  strategy_id: string;
  section_type: StrategySectionType;
  
  title?: string | null;
  content?: string | null;
  content_html?: string | null;
  
  structured_data?: any | null;
  attachments?: any[] | null;
  subsections?: any[] | null;
  
  is_completed: boolean;
  completed_at?: string | null;
  completed_by?: string | null;
  
  position: number;
  
  ai_generated: boolean;
  ai_suggestions?: any[] | null;
  
  created_at: string;
  updated_at: string;
}

export interface CreateStrategyInput {
  title: string;
  description?: string;
  client_id?: string;
  period_start?: string;
  period_end?: string;
  workspace_id: string;
}

export interface ExtendedCreateStrategyInput extends CreateStrategyInput {
  business_type?: 'product' | 'service';
  swot?: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  competitors?: {
    name: string;
    url: string;
    analysis: string;
  }[];
  objectives?: string[];
  kpis?: string[];
  segmentation?: string;
  targeting?: string;
  positioning?: string;
  personas?: {
    name: string;
    description: string;
    platform: string;
  }[];
  marketing_mix?: {
    product: string;
    price: string;
    place: string;
    promotion: string;
    people: string;
    process: string;
    physicalEvidence: string;
  };
  action_plan?: {
    responsibilities: string;
    schedule: string;
    budget: string;
  };
  control?: {
    tools: string;
    reporting: string;
    contingency: string;
  };
  milestones_completed?: number;
  total_milestones?: number;
  emoji?: string;
  timeline?: string; // Legacy/UI field mapping
}

export interface UpdateStrategyInput {
  title?: string;
  description?: string;
  status?: string;
  period_start?: string;
  period_end?: string;
  executive_summary?: string;
}

export function mapDbRowToStrategy(row: any): Strategy {
  // Safe defaults for UI fields not present in DB
  const sections = row.strategy_sections?.map(mapDbRowToStrategySection) || [];
  
  // Calculate milestones from sections or use placeholder
  // If we tracked milestones in sections, we could calculate here.
  const completedMilestones = 0; 
  const totalMilestones = 6; // Default SOSTAC steps

  return {
    ...row,
    // Add missing UI fields with defaults
    emoji: row.emoji || '🎯', 
    client: row.client_id ? 'Client' : 'Internal', // Placeholder until client join
    timeline: row.period_start && row.period_end 
      ? `${new Date(row.period_start).toLocaleDateString()} - ${new Date(row.period_end).toLocaleDateString()}`
      : 'No timeline',
    milestonesCompleted: completedMilestones,
    totalMilestones: totalMilestones,
    owner: row.created_by ? 'User' : 'On', // Placeholder
    sections: sections
  };
}

export function mapDbRowToStrategySection(row: any): StrategySection {
  return {
    ...row
  };
}