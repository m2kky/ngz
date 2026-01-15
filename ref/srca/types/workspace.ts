export interface WorkspaceTaskStatus {
  id: string;
  workspace_id: string;
  name: string;
  color: string;
  icon?: string;
  category?: string;
  is_default?: boolean;
  is_completed?: boolean;
  is_cancelled?: boolean;
  position?: number;
  created_at: string;
  created_by?: string;
}

export interface WorkspaceTaskPriority {
  id: string;
  workspace_id: string;
  name: string;
  color: string;
  icon?: string;
  weight?: number;
  is_default?: boolean;
  position?: number;
  created_at: string;
  created_by?: string;
}

export interface WorkspaceTag {
  id: string;
  workspace_id: string;
  name: string;
  color: string;
  description?: string;
  category?: string;
  created_at: string;
  created_by?: string;
}

export interface XPTransaction {
  id: string;
  workspace_id: string;
  user_id: string;
  amount: number;
  balance_after: number;
  source_type: string;
  source_id?: string;
  description?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface Achievement {
  id: string;
  workspace_id: string;
  name: string;
  description: string;
  icon?: string;
  color?: string;
  image_url?: string;
  category?: string;
  requirement_type: string;
  requirement_config: Record<string, any>;
  xp_reward?: number;
  rarity?: string;
  is_hidden?: boolean;
  is_active?: boolean;
  position?: number;
  times_earned?: number;
  created_at: string;
  created_by?: string;
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  current_progress?: number;
  target_progress?: number;
  earned_at?: string;
  is_completed?: boolean;
  is_showcased?: boolean;
  showcase_position?: number;
  notification_sent?: boolean;
  created_at: string;
  updated_at: string;
}