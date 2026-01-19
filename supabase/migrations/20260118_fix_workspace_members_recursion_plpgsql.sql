begin;

drop policy if exists "View workspace members safe" on public.workspace_members;

drop function if exists public.get_my_workspace_ids();

create function public.get_my_workspace_ids()
returns uuid[]
language plpgsql
security definer
stable
set search_path = public
as $$
declare
  ids uuid[];
begin
  select coalesce(array_agg(workspace_id), '{}')
    into ids
  from public.workspace_members
  where user_id = auth.uid()
    and status = 'active';

  return ids;
end;
$$;

create policy "View workspace members safe"
on public.workspace_members
for select
to authenticated
using (
  workspace_id = any(public.get_my_workspace_ids())
);

create or replace function public.is_workspace_admin(_workspace_id uuid)
returns boolean
language plpgsql
security definer
stable
set search_path = public
as $$
declare
  role_name text;
begin
  if exists(
    select 1 from public.workspaces w
    where w.id = _workspace_id and w.created_by = auth.uid()
  ) then
    return true;
  end if;

  select r.name
    into role_name
  from public.workspace_members wm
  join public.roles r on r.id = wm.role_id
  where wm.workspace_id = _workspace_id
    and wm.user_id = auth.uid()
    and wm.status = 'active'
  limit 1;

  return role_name in ('Owner','Admin');
end;
$$;

drop policy if exists "Anyone can view invite by token" on public.invites;
drop policy if exists "invites_select_policy" on public.invites;
drop policy if exists "invites_insert_policy" on public.invites;
drop policy if exists "invites_delete_policy" on public.invites;

create policy "invites_select_policy"
on public.invites
for select
to authenticated
using (
  invites.workspace_id = any(public.get_my_workspace_ids())
);

create policy "invites_insert_policy"
on public.invites
for insert
to authenticated
with check (
  public.is_workspace_admin(invites.workspace_id)
  and invites.created_by = auth.uid()
);

create policy "invites_delete_policy"
on public.invites
for delete
to authenticated
using (
  public.is_workspace_admin(invites.workspace_id)
);

commit;

