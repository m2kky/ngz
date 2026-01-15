-- 1. Create property_definitions table if it doesn't exist
CREATE TABLE IF NOT EXISTS property_definitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('task', 'project', 'client')),
  name TEXT NOT NULL,
  key TEXT NOT NULL,
  property_type TEXT NOT NULL, -- Constraint added/updated below
  config JSONB DEFAULT '{}',
  is_required BOOLEAN DEFAULT false,
  is_visible BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(workspace_id, entity_type, key)
);

-- 2. Update/Reset Check Constraint for Types
ALTER TABLE property_definitions DROP CONSTRAINT IF EXISTS property_definitions_property_type_check;

ALTER TABLE property_definitions 
ADD CONSTRAINT property_definitions_property_type_check 
CHECK (property_type IN ('text', 'number', 'date', 'select', 'multi_select', 'checkbox', 'url', 'email', 'person', 'files'));

-- 3. Add custom_properties JSONB column to entities
DO $$ 
BEGIN 
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tasks' AND column_name = 'custom_properties') THEN
    ALTER TABLE tasks ADD COLUMN custom_properties JSONB DEFAULT '{}';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'projects' AND column_name = 'custom_properties') THEN
    ALTER TABLE projects ADD COLUMN custom_properties JSONB DEFAULT '{}';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'custom_properties') THEN
    ALTER TABLE clients ADD COLUMN custom_properties JSONB DEFAULT '{}';
  END IF;
END $$;

-- 4. Enable RLS
ALTER TABLE property_definitions ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies
DROP POLICY IF EXISTS "Users can view property definitions of their workspace" ON property_definitions;
CREATE POLICY "Users can view property definitions of their workspace" ON property_definitions
  FOR SELECT USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admins can manage property definitions" ON property_definitions;
CREATE POLICY "Admins can manage property definitions" ON property_definitions
  FOR ALL USING (
    workspace_id IN (
      SELECT workspace_id FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role::text IN ('admin', 'owner')
    )
  );

-- 6. Storage Bucket for Files
INSERT INTO storage.buckets (id, name, public) 
VALUES ('attachments', 'attachments', true) 
ON CONFLICT (id) DO NOTHING;

-- Storage Policies
-- Drop existing policies to ensure clean state or use conditional logic manually
DO $$
BEGIN
  BEGIN
    DROP POLICY "Public Access Attachments" ON storage.objects;
  EXCEPTION WHEN undefined_object THEN END;
  
  BEGIN
    DROP POLICY "Authenticated Upload Attachments" ON storage.objects;
  EXCEPTION WHEN undefined_object THEN END;
END $$;

CREATE POLICY "Public Access Attachments" ON storage.objects FOR SELECT USING (bucket_id = 'attachments');
CREATE POLICY "Authenticated Upload Attachments" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'attachments' AND auth.role() = 'authenticated');
