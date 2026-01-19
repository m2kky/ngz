-- 1. Update 'Member' role permissions to include basic view access
-- This ensures they can see projects and clients, but not delete/manage them.
UPDATE roles
SET permissions = jsonb_set(
  jsonb_set(
    permissions,
    '{projects}',
    '{"view": true, "create": false, "edit": false, "delete": false, "manage": false}'::jsonb
  ),
  '{clients}',
  '{"view": true, "create": false, "edit": false, "delete": false, "manage": false}'::jsonb
)
WHERE name = 'Member';

-- 2. Create a helper function to check permissions in RLS
-- This function gets the user's permissions for the specific workspace row
CREATE OR REPLACE FUNCTION check_permission(
  p_workspace_id UUID,
  p_permission_path TEXT[] -- e.g. ARRAY['projects', 'view']
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  v_permissions JSONB;
  v_has_permission BOOLEAN;
BEGIN
  -- Get permissions using the existing logic (reusing get_user_permissions logic internally for speed)
  -- or calling the function directly. Calling the function is cleaner.
  v_permissions := get_user_permissions(auth.uid(), p_workspace_id);
  
  -- Check if the user has 'manage' on the module (e.g. projects.manage)
  IF (v_permissions -> p_permission_path[1] ->> 'manage')::boolean IS TRUE THEN
    RETURN TRUE;
  END IF;

  -- Check specific permission
  RETURN (v_permissions #>> p_permission_path)::boolean IS TRUE;
END;
$$;

-- 3. Update RLS Policies for PROJECTS
DROP POLICY IF EXISTS "Members can access projects" ON projects;
DROP POLICY IF EXISTS "Users can view workspace projects" ON projects;
DROP POLICY IF EXISTS "Users can insert projects" ON projects;
DROP POLICY IF EXISTS "Users can update workspace projects" ON projects;

CREATE POLICY "View projects" ON projects FOR SELECT
USING (
  workspace_id = ANY(get_my_workspace_ids()) 
  AND check_permission(workspace_id, ARRAY['projects', 'view'])
);

CREATE POLICY "Create projects" ON projects FOR INSERT
WITH CHECK (
  workspace_id = ANY(get_my_workspace_ids()) 
  AND check_permission(workspace_id, ARRAY['projects', 'create'])
);

CREATE POLICY "Edit projects" ON projects FOR UPDATE
USING (
  workspace_id = ANY(get_my_workspace_ids()) 
  AND check_permission(workspace_id, ARRAY['projects', 'edit'])
);

CREATE POLICY "Delete projects" ON projects FOR DELETE
USING (
  workspace_id = ANY(get_my_workspace_ids()) 
  AND check_permission(workspace_id, ARRAY['projects', 'delete'])
);

-- 4. Update RLS Policies for CLIENTS
DROP POLICY IF EXISTS "Users can view workspace clients" ON clients;
DROP POLICY IF EXISTS "Users can insert clients" ON clients;
DROP POLICY IF EXISTS "Users can update workspace clients" ON clients;

CREATE POLICY "View clients" ON clients FOR SELECT
USING (
  workspace_id = ANY(get_my_workspace_ids()) 
  AND check_permission(workspace_id, ARRAY['clients', 'view'])
);

CREATE POLICY "Create clients" ON clients FOR INSERT
WITH CHECK (
  workspace_id = ANY(get_my_workspace_ids()) 
  AND check_permission(workspace_id, ARRAY['clients', 'create'])
);

CREATE POLICY "Edit clients" ON clients FOR UPDATE
USING (
  workspace_id = ANY(get_my_workspace_ids()) 
  AND check_permission(workspace_id, ARRAY['clients', 'edit'])
);

-- 5. Update RLS Policies for TASKS (Fixing the placeholder)
DROP POLICY IF EXISTS "Public access for tasks" ON tasks;
DROP POLICY IF EXISTS "Users can view workspace tasks" ON tasks;
DROP POLICY IF EXISTS "Users can insert tasks" ON tasks;
DROP POLICY IF EXISTS "Users can update workspace tasks" ON tasks;

CREATE POLICY "View tasks" ON tasks FOR SELECT
USING (
  workspace_id = ANY(get_my_workspace_ids()) 
  AND check_permission(workspace_id, ARRAY['tasks', 'view'])
);

CREATE POLICY "Create tasks" ON tasks FOR INSERT
WITH CHECK (
  workspace_id = ANY(get_my_workspace_ids()) 
  AND check_permission(workspace_id, ARRAY['tasks', 'create'])
);

CREATE POLICY "Edit tasks" ON tasks FOR UPDATE
USING (
  workspace_id = ANY(get_my_workspace_ids()) 
  AND (
    check_permission(workspace_id, ARRAY['tasks', 'edit'])
    OR assignee_id = auth.uid() -- Allow assignees to edit their own tasks
  )
);

CREATE POLICY "Delete tasks" ON tasks FOR DELETE
USING (
  workspace_id = ANY(get_my_workspace_ids()) 
  AND check_permission(workspace_id, ARRAY['tasks', 'delete'])
);
