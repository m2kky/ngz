begin;

create or replace function public.verify_invite_token(lookup_token text)
returns table (
  workspace_id uuid,
  workspace_name text,
  email text,
  role_id uuid,
  expires_at timestamptz,
  used_at timestamptz
)
language plpgsql
security definer
stable
set search_path = public
as $$
begin
  return query
  select
    i.workspace_id,
    w.name as workspace_name,
    i.email,
    i.role_id,
    i.expires_at,
    i.used_at
  from public.invites i
  join public.workspaces w on w.id = i.workspace_id
  where i.token = lookup_token
    and i.used_at is null
    and (i.expires_at is null or i.expires_at > now())
  limit 1;
end;
$$;

grant execute on function public.verify_invite_token(text) to anon, authenticated;

commit;

