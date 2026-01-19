-- Fix permissions for users table to allow reading user details (for invites, members list, etc.)
-- This is critical for resolving "permission denied for table users" errors.

BEGIN;

-- 1. Ensure RLS is enabled (it should be, but just in case)
ALTER TABLE "public"."users" ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing policy if it exists to avoid conflicts
DROP POLICY IF EXISTS "Allow read access for all authenticated users" ON "public"."users";

-- 3. Create the policy allowing ANY authenticated user to read ALL user profiles.
--    This is generally safe for a "users" table containing public profile info (name, avatar, email).
--    Strictly private data should be in a separate table or protected by column-level security if needed.
CREATE POLICY "Allow read access for all authenticated users"
ON "public"."users"
FOR SELECT
TO authenticated
USING (true);

-- 4. Verify/Fix Invites Permissions just in case
DROP POLICY IF EXISTS "Users can view invites for their workspaces" ON "public"."invites";
CREATE POLICY "Users can view invites for their workspaces"
ON "public"."invites"
FOR SELECT
TO authenticated
USING (
  workspace_id IN (
    SELECT workspace_id 
    FROM workspace_members 
    WHERE user_id = auth.uid()
  )
);

COMMIT;
