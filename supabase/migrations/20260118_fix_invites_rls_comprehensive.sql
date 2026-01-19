-- Comprehensive RLS fix for invites table
-- This migration drops ALL existing policies and recreates them to ensure no conflicts or missing permissions.

BEGIN;

-- 1. Ensure RLS is enabled
ALTER TABLE "public"."invites" ENABLE ROW LEVEL SECURITY;

-- 2. Drop ALL existing policies to ensure a clean slate
DROP POLICY IF EXISTS "Users can view invites for their workspaces" ON "public"."invites";
DROP POLICY IF EXISTS "Users can create invites for their workspaces" ON "public"."invites";
DROP POLICY IF EXISTS "Users can delete invites for their workspaces" ON "public"."invites";
DROP POLICY IF EXISTS "Enable read access for all users" ON "public"."invites";
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON "public"."invites";
DROP POLICY IF EXISTS "Enable delete for users based on user_id" ON "public"."invites";

-- 3. Create comprehensive policies

-- POLICY: VIEW (SELECT)
-- Allow access if user is a member of the workspace OR the creator of the workspace
CREATE POLICY "invites_select_policy"
ON "public"."invites"
FOR SELECT
TO authenticated
USING (
  workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  )
  OR
  workspace_id IN (
    SELECT id FROM workspaces WHERE created_by = auth.uid()
  )
);

-- POLICY: CREATE (INSERT)
-- Allow access if user is a member of the workspace OR the creator of the workspace
-- We also verify the 'created_by' field matches the auth user to prevent spoofing
CREATE POLICY "invites_insert_policy"
ON "public"."invites"
FOR INSERT
TO authenticated
WITH CHECK (
  (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
    OR
    workspace_id IN (
      SELECT id FROM workspaces WHERE created_by = auth.uid()
    )
  )
  AND
  created_by = auth.uid()
);

-- POLICY: DELETE
-- Allow access if user is a member of the workspace OR the creator of the workspace
CREATE POLICY "invites_delete_policy"
ON "public"."invites"
FOR DELETE
TO authenticated
USING (
  workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  )
  OR
  workspace_id IN (
    SELECT id FROM workspaces WHERE created_by = auth.uid()
  )
);

COMMIT;
