-- Update Owner role to have full permissions for projects and clients
UPDATE roles
SET permissions = jsonb_set(
  jsonb_set(
    permissions,
    '{projects}',
    '{"view": true, "create": true, "edit": true, "delete": true, "manage": true}'::jsonb
  ),
  '{clients}',
  '{"view": true, "create": true, "edit": true, "delete": true, "manage": true}'::jsonb
)
WHERE name = 'Owner';

-- Update Admin role (assuming it exists and needs similar access)
UPDATE roles
SET permissions = jsonb_set(
  jsonb_set(
    permissions,
    '{projects}',
    '{"view": true, "create": true, "edit": true, "delete": true, "manage": true}'::jsonb
  ),
  '{clients}',
  '{"view": true, "create": true, "edit": true, "delete": true, "manage": true}'::jsonb
)
WHERE name = 'Admin';

-- Update Manager role to have manage access for projects/clients
UPDATE roles
SET permissions = jsonb_set(
  jsonb_set(
    permissions,
    '{projects}',
    '{"view": true, "create": true, "edit": true, "delete": true, "manage": true}'::jsonb
  ),
  '{clients}',
  '{"view": true, "create": true, "edit": true, "delete": true, "manage": true}'::jsonb
)
WHERE name = 'Manager';
