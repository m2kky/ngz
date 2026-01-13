-- ============================================
-- RLS POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE invites ENABLE ROW LEVEL SECURITY;

-- Helper function: Get user's workspaces
-- Defined as SECURITY DEFINER to bypass RLS on workspace_members when called
CREATE OR REPLACE FUNCTION get_user_workspace_ids()
RETURNS UUID[] AS $$
  SELECT ARRAY_AGG(workspace_id)
  FROM workspace_members
  WHERE user_id = auth.uid() AND status = 'active';
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- ============================================
-- 1. USERS
-- ============================================
CREATE POLICY "Users can view their own profile" ON users
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE USING (id = auth.uid());

-- ============================================
-- 2. WORKSPACE MEMBERS
-- ============================================
-- Users can see their own memberships
CREATE POLICY "Users can view own membership" ON workspace_members
  FOR SELECT USING (user_id = auth.uid());

-- For the Demo/MVP: Allow users to join workspaces (Insert own membership)
CREATE POLICY "Users can join workspaces" ON workspace_members
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- ============================================
-- 3. WORKSPACES
-- ============================================
-- Users can view workspaces they are members of
CREATE POLICY "Users can view their workspaces" ON workspaces
  FOR SELECT USING (id = ANY(get_user_workspace_ids()));

-- Allow users to see the Demo Workspace even if not a member (to join it)
CREATE POLICY "Users can view demo workspace" ON workspaces
  FOR SELECT USING (slug = 'ninjawy-demo');

-- ============================================
-- 4. INVITES
-- ============================================
CREATE POLICY "Users can view invites by email" ON invites
  FOR SELECT USING (email = (SELECT email FROM auth.users WHERE id = auth.uid()));

