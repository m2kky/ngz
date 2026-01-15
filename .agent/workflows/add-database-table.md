---
description: Add a new database table with proper RLS and triggers
---

# Add Database Table Workflow

## Step 1: Document First
1. Update relevant documentation in `docs-new/`
2. Define table purpose and relationships
3. Document required properties

## Step 2: Create Migration File
1. Create new SQL file in `supabase/scripts/`:
   - Name format: `{number}_{description}.sql`
   - Example: `08_create_strategies_table.sql`

## Step 3: Define Table Schema
```sql
CREATE TABLE {table_name} (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  
  -- Core fields
  name TEXT NOT NULL,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  archived_at TIMESTAMPTZ  -- For soft delete
);
```

## Step 4: Add Indexes
```sql
CREATE INDEX idx_{table}_workspace ON {table_name}(workspace_id);
CREATE INDEX idx_{table}_status ON {table_name}(status);  -- if applicable
-- Add GIN indexes for JSONB/arrays if needed
CREATE INDEX idx_{table}_tags ON {table_name} USING GIN(tags);
```

## Step 5: Enable RLS (MANDATORY)
```sql
ALTER TABLE {table_name} ENABLE ROW LEVEL SECURITY;
```

## Step 6: Add RLS Policies
```sql
-- Select policy
CREATE POLICY "Users can view workspace {table_name}" ON {table_name}
  FOR SELECT USING (workspace_id = ANY(get_user_workspace_ids()));

-- Insert policy
CREATE POLICY "Users can insert {table_name}" ON {table_name}
  FOR INSERT WITH CHECK (workspace_id = ANY(get_user_workspace_ids()));

-- Update policy
CREATE POLICY "Users can update workspace {table_name}" ON {table_name}
  FOR UPDATE USING (workspace_id = ANY(get_user_workspace_ids()));

-- For client-scoped access, add additional checks
-- CREATE POLICY "Client-scoped access" ON {table_name}
--   FOR SELECT USING (can_access_client(client_id));
```

## Step 7: Add Triggers
```sql
-- Auto-update updated_at
CREATE TRIGGER update_{table}_updated_at BEFORE UPDATE ON {table_name}
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Add audit triggers if needed
-- CREATE TRIGGER {table}_audit_trigger AFTER INSERT OR UPDATE OR DELETE ON {table_name}
--   FOR EACH ROW EXECUTE FUNCTION audit_log_trigger();
```

## Step 8: Update TypeScript Types
1. Generate types from Supabase:
```
npx supabase gen types typescript --local > web/src/types/database.types.ts
```
Or update manually in `web/src/types/database.types.ts`

## Step 9: Test Migration
1. Apply migration to local database
2. Test RLS policies with different users
3. Verify indexes are created
4. Test soft delete if implemented

## Step 10: Document
1. Update implementation docs if needed
2. Add to migration checklist
3. Document any special RLS rules

## Security Checklist
- [ ] RLS is enabled
- [ ] All policies check workspace_id
- [ ] Client-scoped access is enforced if needed
- [ ] Soft delete is used instead of hard delete (if applicable)
- [ ] Audit triggers are added (if needed)
- [ ] Indexes are optimized for common queries
