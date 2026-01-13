-- Seed Data

-- 1. Create a demo workspace
INSERT INTO workspaces (id, name, slug, theme)
VALUES 
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Ninjawy Demo', 'ninjawy-demo', 'dark');

-- 2. Note: Users are usually created via Auth. 
-- However, for local dev, you might want to insert a user if you have their auth.uid()
-- INSERT INTO workspace_members (workspace_id, user_id, role)
-- VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'YOUR_USER_ID_HERE', 'owner');
