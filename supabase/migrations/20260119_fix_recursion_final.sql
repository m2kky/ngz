-- Fix infinite recursion by standardizing on SECURITY DEFINER functions for workspace access

-- 1. Drop the problematic policy that queries workspace_members directly
DROP POLICY IF EXISTS "Users can view their workspaces" ON public.workspaces;
DROP POLICY IF EXISTS "Users can view workspaces they are members of" ON public.workspaces;

-- 2. Create a consolidated, safe policy using the SECURITY DEFINER function
CREATE POLICY "Users can view their workspaces"
ON public.workspaces
FOR SELECT
USING (
  id IN (SELECT unnest(get_my_workspace_ids()))
  OR 
  created_by = auth.uid()
  OR 
  visibility = 'public'
);

-- 3. Ensure get_my_workspace_ids is performant and correct
CREATE OR REPLACE FUNCTION public.get_my_workspace_ids()
RETURNS uuid[]
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  ids uuid[];
BEGIN
  SELECT COALESCE(array_agg(workspace_id), '{}')
  INTO ids
  FROM public.workspace_members
  WHERE user_id = auth.uid()
    AND status = 'active';

  RETURN ids;
END;
$$;
