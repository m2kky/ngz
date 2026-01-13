-- ============================================
-- 5. CLIENTS
-- ============================================
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  logo_url TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
  primary_contact_name TEXT,
  primary_contact_email TEXT,
  primary_contact_phone TEXT,
  website TEXT,
  social_links JSONB DEFAULT '{}',
  owner_id UUID REFERENCES users(id),
  tags TEXT[] DEFAULT '{}',
  notes_doc JSONB DEFAULT '{}', -- Tiptap JSON
  custom_properties JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(workspace_id, slug)
);

CREATE INDEX idx_clients_workspace ON clients(workspace_id);
CREATE INDEX idx_clients_status ON clients(status);

-- ============================================
-- 6. PROJECTS
-- ============================================
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('planning', 'active', 'on_hold', 'completed', 'archived')),
  owner_id UUID REFERENCES users(id),
  start_date DATE,
  end_date DATE,
  tags TEXT[] DEFAULT '{}',
  body_doc JSONB DEFAULT '{}',
  custom_properties JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_projects_workspace ON projects(workspace_id);
CREATE INDEX idx_projects_client ON projects(client_id);

-- ============================================
-- 7. TASKS
-- ============================================
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  parent_task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  
  -- Core properties
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'backlog',
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  due_date DATE,
  start_date DATE,
  
  -- Assignees (multiple)
  assignee_ids UUID[] DEFAULT '{}',
  
  -- Content
  body_doc JSONB DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',
  
  -- Custom
  custom_properties JSONB DEFAULT '{}',
  
  -- Order for manual sorting
  sort_order INTEGER DEFAULT 0,
  
  -- Timestamps
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ
);

CREATE INDEX idx_tasks_workspace ON tasks(workspace_id);
CREATE INDEX idx_tasks_client ON tasks(client_id);
CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_assignees ON tasks USING GIN(assignee_ids);

-- ============================================
-- RLS POLICIES FOR NEW TABLES
-- ============================================

-- Enable RLS
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Helper function: Check if user can access client
CREATE OR REPLACE FUNCTION can_access_client(p_client_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_member workspace_members%ROWTYPE;
BEGIN
  -- Simple check: if user is member of workspace, they can access (for MVP)
  -- Later we can add client-specific restrictions
  RETURN EXISTS (
    SELECT 1 
    FROM workspace_members wm
    JOIN clients c ON c.workspace_id = wm.workspace_id
    WHERE c.id = p_client_id
      AND wm.user_id = auth.uid()
      AND wm.status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Clients Policies
CREATE POLICY "Users can view workspace clients" ON clients
  FOR SELECT USING (workspace_id = ANY(get_user_workspace_ids()));

CREATE POLICY "Users can insert clients" ON clients
  FOR INSERT WITH CHECK (workspace_id = ANY(get_user_workspace_ids()));

CREATE POLICY "Users can update workspace clients" ON clients
  FOR UPDATE USING (workspace_id = ANY(get_user_workspace_ids()));

-- Projects Policies
CREATE POLICY "Users can view workspace projects" ON projects
  FOR SELECT USING (workspace_id = ANY(get_user_workspace_ids()));

CREATE POLICY "Users can insert projects" ON projects
  FOR INSERT WITH CHECK (workspace_id = ANY(get_user_workspace_ids()));

CREATE POLICY "Users can update workspace projects" ON projects
  FOR UPDATE USING (workspace_id = ANY(get_user_workspace_ids()));

-- Tasks Policies
CREATE POLICY "Users can view workspace tasks" ON tasks
  FOR SELECT USING (workspace_id = ANY(get_user_workspace_ids()));

CREATE POLICY "Users can insert tasks" ON tasks
  FOR INSERT WITH CHECK (workspace_id = ANY(get_user_workspace_ids()));

CREATE POLICY "Users can update workspace tasks" ON tasks
  FOR UPDATE USING (workspace_id = ANY(get_user_workspace_ids()));

-- ============================================
-- TRIGGERS FOR NEW TABLES
-- ============================================

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
