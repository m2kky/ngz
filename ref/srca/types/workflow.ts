
export type NodeStatus = 'idle' | 'running' | 'completed' | 'error';

export interface WorkflowNodeData {
  label: string;
  status?: NodeStatus;
  output?: any;
  icon?: any; // For the lucide-react icon component or string name
  [key: string]: any;
}

export interface ExecutionResult {
  success: boolean;
  logs: string[];
  outputs: Record<string, any>;
  error?: string;
}

export interface Flow {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  nodes: any[]; // JSONB
  edges: any[]; // JSONB
  status: 'active' | 'inactive' | 'draft';
  created_at: string;
  updated_at: string;
}
