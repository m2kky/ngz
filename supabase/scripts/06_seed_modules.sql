-- Seed Data for Modules

-- Get the Demo Workspace ID (assuming it exists from 02_seed_data.sql)
DO $$
DECLARE
  v_workspace_id UUID;
  v_client_id UUID;
BEGIN
  SELECT id INTO v_workspace_id FROM workspaces WHERE slug = 'ninjawy-demo' LIMIT 1;
  
  IF v_workspace_id IS NOT NULL THEN
    
    -- 1. Create Main Client (Acme Corp) and get ID
    INSERT INTO clients (workspace_id, name, slug, status, primary_contact_name, primary_contact_email, website)
    VALUES (v_workspace_id, 'Acme Corp', 'acme-corp', 'active', 'Alice Smith', 'alice@acme.com', 'https://acme.com')
    ON CONFLICT (workspace_id, slug) DO UPDATE SET name = EXCLUDED.name
    RETURNING id INTO v_client_id;

    -- 2. Create Other Clients
    INSERT INTO clients (workspace_id, name, slug, status, primary_contact_name, primary_contact_email, website)
    VALUES 
      (v_workspace_id, 'Globex Inc', 'globex-inc', 'active', 'Bob Jones', 'bob@globex.com', 'https://globex.com'),
      (v_workspace_id, 'Stark Ind', 'stark-inc', 'inactive', 'Tony Stark', 'tony@stark.com', 'https://stark.com')
    ON CONFLICT (workspace_id, slug) DO NOTHING;

    -- 3. Create Projects (linked to Acme Corp)
    INSERT INTO projects (workspace_id, client_id, name, status, start_date)
    VALUES
      (v_workspace_id, v_client_id, 'Website Redesign', 'active', NOW()),
      (v_workspace_id, v_client_id, 'Q1 Marketing Campaign', 'planning', NOW() + INTERVAL '1 month');

    -- 4. Create Tasks (linked to Acme Corp)
    INSERT INTO tasks (workspace_id, client_id, title, status, priority, due_date)
    VALUES
      (v_workspace_id, v_client_id, 'Design Homepage Mockup', 'in_progress', 'high', NOW() + INTERVAL '3 days'),
      (v_workspace_id, v_client_id, 'Setup Analytics', 'backlog', 'medium', NOW() + INTERVAL '7 days'),
      (v_workspace_id, v_client_id, 'Content Strategy', 'done', 'low', NOW() - INTERVAL '2 days');
      
  END IF;
END $$;
