-- Function to handle new user setup
CREATE OR REPLACE FUNCTION public.handle_new_user_setup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_workspace_id uuid;
  v_role_owner_id uuid;
  v_role_admin_id uuid;
  v_role_member_id uuid;
  v_slug text;
BEGIN
  -- 1. Create a generic workspace name and slug
  -- Generate a random slug part to ensure uniqueness
  v_slug := 'workspace-' || substring(md5(random()::text || clock_timestamp()::text) from 1 for 8);
  
  INSERT INTO public.workspaces (name, slug, created_by)
  VALUES ('My Workspace', v_slug, new.id)
  RETURNING id INTO v_workspace_id;

  -- 2. Create default roles for this workspace
  -- Owner
  INSERT INTO public.roles (workspace_id, name, slug, permissions, is_system, is_default, color, description)
  VALUES (v_workspace_id, 'Owner', 'owner', '{"all": true}'::jsonb, true, false, '#EF4444', 'Full access to the workspace')
  RETURNING id INTO v_role_owner_id;

  -- Admin
  INSERT INTO public.roles (workspace_id, name, slug, permissions, is_system, is_default, color, description)
  VALUES (v_workspace_id, 'Admin', 'admin', '{"admin": true}'::jsonb, true, false, '#3B82F6', 'Can manage most settings');

  -- Member (default)
  INSERT INTO public.roles (workspace_id, name, slug, permissions, is_system, is_default, color, description)
  VALUES (v_workspace_id, 'Member', 'member', '{"read": true}'::jsonb, true, true, '#10B981', 'Regular member access');

  -- 3. Add the user as a member with Owner role
  INSERT INTO public.workspace_members (workspace_id, user_id, role_id, status)
  VALUES (v_workspace_id, new.id, v_role_owner_id, 'active');

  RETURN new;
END;
$$;

-- Trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_setup();
