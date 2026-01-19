-- Enable RLS
ALTER TABLE "public"."workspace_members" ENABLE ROW LEVEL SECURITY;

-- 1. Allow users to view members of their own workspace(s)
--    We join workspace_members with itself to check if the auth user shares a workspace_id with the target row.
DROP POLICY IF EXISTS "Users can view members of their workspaces" ON "public"."workspace_members";

CREATE POLICY "Users can view members of their workspaces"
ON "public"."workspace_members"
FOR SELECT
TO authenticated
USING (
  workspace_id IN (
    SELECT workspace_id 
    FROM workspace_members 
    WHERE user_id = auth.uid()
  )
);

-- 2. Allow workspace owners/admins to manage members (Update/Delete)
--    Assuming 'admin' or 'owner' role is checked via a separate function or direct table query if roles are in workspace_members.
--    However, usually roles are in `user_roles` or `workspace_members` itself.
--    Let's assume for now that if you can *see* the workspace, you can *see* members.
--    Management policies (Insert/Update/Delete) are usually stricter.

-- Allow Insert/Update/Delete if user is owner of the workspace (via workspaces table)
DROP POLICY IF EXISTS "Owners can manage workspace members" ON "public"."workspace_members";

CREATE POLICY "Owners can manage workspace members"
ON "public"."workspace_members"
FOR ALL
TO authenticated
USING (
  workspace_id IN (
    SELECT id 
    FROM workspaces 
    WHERE created_by = auth.uid()
  )
);

-- Note: Ideally we also check for 'admin' role in `workspace_members` or `user_roles` if applicable.
-- But the primary issue "Member Visibility" is solved by the first policy.
