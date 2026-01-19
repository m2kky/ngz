-- Drop the recursive policy
DROP POLICY IF EXISTS "Users can view their workspaces" ON workspaces;

-- Re-create the policy using the security definer function to break the recursion loop
-- The function get_my_workspace_ids() bypasses RLS on workspace_members
CREATE POLICY "Users can view their workspaces" 
ON workspaces 
FOR SELECT 
USING (
  id = ANY(get_my_workspace_ids()) 
  OR created_by = auth.uid() 
  OR visibility = 'public'
);
