-- Fix handle_workspace_setup to use correct tables (roles, workspace_members)
CREATE OR REPLACE FUNCTION public.handle_workspace_setup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_creator_id UUID;
    v_owner_role_id UUID;
BEGIN
    -- Identify the creator
    v_creator_id := COALESCE(NEW.created_by, auth.uid());

    -- A. Seed Workspace Roles (Owner, Admin, Member)
    -- Insert Owner and capture ID
    INSERT INTO public.roles (workspace_id, name, slug, is_system, permissions, color)
    VALUES (NEW.id, 'Owner', 'owner', TRUE, '{"*": {"manage": true}}'::jsonb, '#22c55e')
    ON CONFLICT (workspace_id, slug) DO UPDATE SET name = EXCLUDED.name -- Dummy update to get ID if needed, though usually conflict won't happen on new workspace
    RETURNING id INTO v_owner_role_id;

    -- Insert other roles
    INSERT INTO public.roles (workspace_id, name, slug, is_system, permissions, color) VALUES
        (NEW.id, 'Admin', 'admin', TRUE, '{"*": {"manage": true}}'::jsonb, '#3b82f6'),
        (NEW.id, 'Member', 'member', TRUE, '{"tasks": {"view": true, "create": true, "edit": true}, "projects": {"view": true}, "clients": {"view": true}}'::jsonb, '#6366f1')
    ON CONFLICT (workspace_id, slug) DO NOTHING;

    -- B. Auto-Assign Creator as Owner
    IF v_creator_id IS NOT NULL AND v_owner_role_id IS NOT NULL THEN
        INSERT INTO public.workspace_members (workspace_id, user_id, role_id, status)
        VALUES (NEW.id, v_creator_id, v_owner_role_id, 'active')
        ON CONFLICT (workspace_id, user_id) DO NOTHING;
    END IF;

    -- C. Seed Default Task Statuses
    INSERT INTO public.task_statuses (workspace_id, name, slug, color, position, is_default) VALUES
        (NEW.id, 'Todo', 'todo', 'bg-zinc-500', 0, TRUE),
        (NEW.id, 'In Progress', 'in-progress', 'bg-blue-500', 1, FALSE),
        (NEW.id, 'Review', 'review', 'bg-amber-500', 2, FALSE),
        (NEW.id, 'Done', 'done', 'bg-green-500', 3, FALSE)
    ON CONFLICT (workspace_id, slug) DO NOTHING;

    RETURN NEW;
END;
$$;

-- Create RPC for atomic workspace creation
CREATE OR REPLACE FUNCTION create_workspace_complete(
  p_name text,
  p_slug text,
  p_visibility text
) RETURNS uuid AS $$
DECLARE
  v_workspace_id uuid;
BEGIN
  -- Insert Workspace (Trigger will handle roles and member assignment)
  INSERT INTO workspaces (name, slug, visibility, created_by)
  VALUES (p_name, p_slug, p_visibility, auth.uid())
  RETURNING id INTO v_workspace_id;

  RETURN v_workspace_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
