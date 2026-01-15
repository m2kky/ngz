// Goals/OKRs Types based on database schema from gap analysis
export interface Goal {
  id: string;
  workspace_id: string;
  
  // Basic Info
  title: string;
  description?: string;
  
  // Type & Ownership
  goal_type: 'company' | 'team' | 'individual';
  team_id?: string;
  owner_id?: string;
  owner_name?: string;
  
  // Hierarchy
  parent_id?: string;
  children_count?: number;
  
  // Timeline
  timeframe: 'annual' | 'quarterly' | 'monthly' | 'custom';
  start_date: string;
  end_date: string;
  
  // Progress
  status: 'draft' | 'active' | 'at_risk' | 'behind' | 'on_track' | 'completed' | 'cancelled';
  progress: number; // 0-100
  confidence_level?: number; // 0-100 - how confident are we in achieving this
  
  // Key Results
  key_results?: KeyResult[];
  
  // Tags & Priority
  tags?: string[];
  priority?: 'low' | 'medium' | 'high' | 'critical';
  
  // Metadata
  created_at?: string;
  updated_at?: string;
  created_by?: string;
}

export interface KeyResult {
  id: string;
  goal_id: string;
  
  // Basic Info
  title: string;
  description?: string;
  
  // Measurement
  metric_type: 'number' | 'percentage' | 'currency' | 'boolean' | 'milestone';
  current_value: number;
  target_value: number;
  start_value?: number;
  unit?: string; // e.g., "$", "users", "%"
  
  // Progress
  progress: number; // Calculated: ((current - start) / (target - start)) * 100
  status: 'not_started' | 'on_track' | 'at_risk' | 'behind' | 'completed';
  
  // Assignment
  assignee_id?: string;
  assignee_name?: string;
  
  // Timeline
  due_date?: string;
  
  // Position
  position: number;
  
  // Metadata
  created_at?: string;
  updated_at?: string;
}

export interface GoalUpdate {
  id: string;
  goal_id: string;
  key_result_id?: string;
  
  // Update Content
  update_type: 'progress' | 'status_change' | 'comment' | 'milestone';
  content?: string;
  previous_value?: number;
  new_value?: number;
  
  // Author
  created_by: string;
  author_name?: string;
  
  // Metadata
  created_at: string;
}
