-- Enable RLS on users if not already enabled (it is, but good practice)
alter table "public"."users" enable row level security;

-- Allow users to read all user profiles (needed for displaying "Created by", members list, etc.)
-- We use "if not exists" logic by dropping first or using a do block, but standard SQL doesn't support "create policy if not exists" easily.
-- We will just create it. If it conflicts, we can drop it first.

drop policy if exists "Allow read access for all authenticated users" on "public"."users";

create policy "Allow read access for all authenticated users"
on "public"."users"
for select
to authenticated
using (true);

-- Also check invites policies. 
-- Ensure users can view invites for their workspace.
drop policy if exists "Users can view invites for their workspaces" on "public"."invites";

create policy "Users can view invites for their workspaces"
on "public"."invites"
for select
to authenticated
using (
  workspace_id in (
    select workspace_id 
    from workspace_members 
    where user_id = auth.uid()
  )
);

-- Ensure users can create invites for their workspaces
drop policy if exists "Users can create invites for their workspaces" on "public"."invites";

create policy "Users can create invites for their workspaces"
on "public"."invites"
for insert
to authenticated
with check (
  workspace_id in (
    select workspace_id 
    from workspace_members 
    where user_id = auth.uid()
  )
);

-- Ensure users can delete invites (revoke)
drop policy if exists "Users can delete invites for their workspaces" on "public"."invites";

create policy "Users can delete invites for their workspaces"
on "public"."invites"
for delete
to authenticated
using (
  workspace_id in (
    select workspace_id 
    from workspace_members 
    where user_id = auth.uid()
  )
);
