-- ============================================
-- COMMENTS & ACTIVITY LOGS
-- ============================================

-- ============================================
-- 1. COMMENTS TABLE
-- ============================================
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  
  record_type TEXT NOT NULL,  -- 'task', 'project', 'client', 'meeting'
  record_id UUID NOT NULL,
  
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  
  mentioned_user_ids UUID[] DEFAULT '{}',
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  archived_at TIMESTAMPTZ  -- للـ soft delete
);

CREATE INDEX idx_comments_record ON comments(record_type, record_id);
CREATE INDEX idx_comments_workspace ON comments(workspace_id);
CREATE INDEX idx_comments_user ON comments(user_id);
CREATE INDEX idx_comments_archived ON comments(archived_at) WHERE archived_at IS NULL;

-- ============================================
-- 2. ACTIVITY LOGS TABLE
-- ============================================
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  
  user_id UUID REFERENCES users(id),  -- NULL for system actions
  
  record_type TEXT NOT NULL,  -- 'task', 'project', 'client', 'meeting'
  record_id UUID NOT NULL,
  
  action_type TEXT NOT NULL,  -- 'created', 'updated', 'status_changed', 'assigned', etc.
  
  metadata JSONB DEFAULT '{}',  -- {field: 'status', old_value: 'todo', new_value: 'done'}
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activity_record ON activity_logs(record_type, record_id);
CREATE INDEX idx_activity_workspace ON activity_logs(workspace_id);
CREATE INDEX idx_activity_created ON activity_logs(created_at DESC);

-- ============================================
-- 3. ENABLE RLS
-- ============================================
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 4. RLS POLICIES - COMMENTS
-- ============================================

-- Users can view workspace comments (excluding archived)
CREATE POLICY "Users can view workspace comments" ON comments
  FOR SELECT USING (
    workspace_id = ANY(get_user_workspace_ids())
    AND archived_at IS NULL
  );

-- Users can insert workspace comments
CREATE POLICY "Users can insert workspace comments" ON comments
  FOR INSERT WITH CHECK (
    workspace_id = ANY(get_user_workspace_ids())
    AND user_id = auth.uid()
  );

-- Users can update their own comments
CREATE POLICY "Users can update own comments" ON comments
  FOR UPDATE USING (
    workspace_id = ANY(get_user_workspace_ids())
    AND user_id = auth.uid()
  );

-- ============================================
-- 5. RLS POLICIES - ACTIVITY LOGS
-- ============================================

-- Users can view workspace activity
CREATE POLICY "Users can view workspace activity" ON activity_logs
  FOR SELECT USING (workspace_id = ANY(get_user_workspace_ids()));

-- Users can insert activity logs
CREATE POLICY "Users can insert activity logs" ON activity_logs
  FOR INSERT WITH CHECK (workspace_id = ANY(get_user_workspace_ids()));

-- ============================================
-- 6. TRIGGERS
-- ============================================

-- Auto-update updated_at for comments
CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
