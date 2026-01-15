// Trigger Types
export type TriggerType = 
  | 'manual' 
  | 'schedule' 
  | 'task_created' 
  | 'task_completed' 
  | 'project_status_change'
  | 'meeting_scheduled'
  | 'webhook';

export interface TriggerConfig {
  type: TriggerType;
  schedule_cron?: string; // For schedule trigger
  schedule_timezone?: string;
  entity_type?: string; // For entity-based triggers
  conditions?: FlowCondition[];
}

// Action Types
export type ActionType = 
  | 'send_notification' 
  | 'create_task' 
  | 'update_field' 
  | 'send_email'
  | 'call_webhook'
  | 'add_xp'
  | 'assign_user';

export interface ActionStep {
  id: string;
  type: ActionType;
  config: Record<string, any>;
  position: number;
  label?: string;
}

// Conditions
export interface FlowCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
  value: string | number | boolean;
}

// Run History
export interface FlowRun {
  id: string;
  flow_id: string;
  status: 'success' | 'failed' | 'running' | 'cancelled';
  started_at: string;
  finished_at?: string;
  duration_ms?: number;
  trigger_type: TriggerType;
  error_message?: string;
  steps_executed: number;
  steps_total: number;
}

// Main Workflow Interface
export interface Workflow {
  id: string;
  name: string;
  description: string;
  trigger: string;
  status: 'active' | 'paused' | 'draft';
  lastRun?: string;
  runsMonth: number;
  // Enhanced fields
  trigger_config?: TriggerConfig;
  actions?: ActionStep[];
  conditions?: FlowCondition[];
  runs?: FlowRun[];
  run_count?: number;
  success_rate?: number;
  average_duration_ms?: number;
  last_error?: string;
  created_at?: string;
  updated_at?: string;
}
