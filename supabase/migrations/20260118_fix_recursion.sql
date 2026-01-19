-- Fix Infinite Recursion in RLS Policies
-- We use a SECURITY DEFINER function to bypass RLS when checking for membership.
-- This breaks the cycle: Table -> Policy -> Select Table -> Policy ...

BEGIN;

-- 1. Create Helper Function (SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.is_member_of(_workspace_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM workspace_members 
    WHERE workspace_id = _workspace_id 
    AND user_id = auth.uid()
    -- We can optionally check status here, but keeping it broad for visibility is safer for now
  );
$$;

-- 2. Fix workspace_members Policies

-- Drop old recursive policies
DROP POLICY IF EXISTS "Users can view members of their workspaces" ON "public"."workspace_members";
DROP POLICY IF EXISTS "Owners can manage workspace members" ON "public"."workspace_members";

-- Create new VIEW policy using the function
CREATE POLICY "Users can view members of their workspaces"
ON "public"."workspace_members"
FOR SELECT
TO authenticated
USING (
  is_member_of(workspace_id) 
  OR 
  -- Allow owner to see members even if not in the list (failsafe)
  EXISTS (SELECT 1 FROM workspaces WHERE id = workspace_id AND created_by = auth.uid())
);

-- Create new MANAGE policy (Insert/Update/Delete) for Owners
CREATE POLICY "Owners can manage workspace members"
ON "public"."workspace_members"
FOR ALL
TO authenticated
USING (
  EXISTS (SELECT 1 FROM workspaces WHERE id = workspace_id AND created_by = auth.uid())
);


-- 3. Fix Invites Policies (Optimization)
-- While invites didn't strictly error with recursion, using the function is safer and faster.

DROP POLICY IF EXISTS "invites_select_policy" ON "public"."invites";
DROP POLICY IF EXISTS "invites_insert_policy" ON "public"."invites";
DROP POLICY IF EXISTS "invites_delete_policy" ON "public"."invites";

CREATE POLICY "invites_select_policy"
ON "public"."invites"
FOR SELECT
TO authenticated
USING (
  is_member_of(workspace_id)
  OR
  EXISTS (SELECT 1 FROM workspaces WHERE id = workspace_id AND created_by = auth.uid())
);

CREATE POLICY "invites_insert_policy"
ON "public"."invites"
FOR INSERT
TO authenticated
WITH CHECK (
  (
    is_member_of(workspace_id)
    OR
    EXISTS (SELECT 1 FROM workspaces WHERE id = workspace_id AND created_by = auth.uid())
  )
  AND
  created_by = auth.uid()
);

CREATE POLICY "invites_delete_policy"
ON "public"."invites"
FOR DELETE
TO authenticated
USING (
  is_member_of(workspace_id)
  OR
  EXISTS (SELECT 1 FROM workspaces WHERE id = workspace_id AND created_by = auth.uid())
);

COMMIT;
