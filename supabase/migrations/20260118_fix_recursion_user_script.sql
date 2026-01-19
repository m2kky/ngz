-- 1. Drop the buggy policy immediately 
DROP POLICY IF EXISTS "View workspace members" ON workspace_members; 
DROP POLICY IF EXISTS "View workspace members" ON public.workspace_members; 
-- Also drop my previous attempt if it exists
DROP POLICY IF EXISTS "Users can view members of their workspaces" ON public.workspace_members;

-- 2. Create a generic secure function to get user's workspaces 
-- This function runs as ADMIN (SECURITY DEFINER), bypassing the RLS loop 
CREATE OR REPLACE FUNCTION get_my_workspace_ids() 
RETURNS setof uuid 
LANGUAGE sql 
SECURITY DEFINER 
SET search_path = public 
STABLE 
AS $$ 
  SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid(); 
$$; 

-- 3. Create the Safe Policy using the function 
CREATE POLICY "View workspace members safe" 
ON workspace_members 
FOR SELECT 
TO authenticated 
USING ( 
  workspace_id IN ( 
    SELECT get_my_workspace_ids() 
  ) 
); 
