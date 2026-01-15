---
description: Add a new automation/workflow trigger
---

# Add Automation Workflow

## Step 1: Document Automation Behavior
1. Update `docs-new/06_PROPERTIES_RELATIONS_AUTOMATIONS.md`
2. Define:
   - Trigger event (status change, create, update, etc.)
   - Conditions (when should it run)
   - Actions (what should happen)
   - Target status/next actions
   - Edge cases

## Step 2: Design Database Schema
Add automation tracking table if not exists:
```sql
CREATE TABLE automations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id),
  name TEXT NOT NULL,
  trigger_type TEXT NOT NULL,  -- 'status_change', 'create', 'update', etc.
  trigger_config JSONB,         -- trigger-specific config
  conditions JSONB,             -- conditions to check
  actions JSONB,                -- actions to perform
  enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE automation_runs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  automation_id UUID REFERENCES automations(id),
  record_type TEXT NOT NULL,
  record_id UUID NOT NULL,
  status TEXT NOT NULL,  -- 'success', 'failed'
  actor_id UUID REFERENCES users(id),
  reason TEXT,
  result JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Step 3: Create Edge Function (if needed)
For complex automations that need server-side logic:

1. Create function in `supabase/functions/run-automation/`
2. Example structure:
```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from '@supabase/supabase-js'

serve(async (req) => {
  const { automation_id, record_id, record_type } = await req.json()
  
  // 1. Fetch automation config
  // 2. Check conditions
  // 3. Execute actions
  // 4. Log run to automation_runs
  
  return new Response(JSON.stringify({ success: true }))
})
```

## Step 4: Create Database Trigger
For automatic execution on database events:

```sql
-- Example: Trigger automation on task status change
CREATE OR REPLACE FUNCTION trigger_task_automation()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if status changed to 'client_review'
  IF NEW.status = 'client_review' AND OLD.status != 'client_review' THEN
    -- Call Edge Function or insert notification
    PERFORM net.http_post(
      url := 'https://your-project.supabase.co/functions/v1/run-automation',
      body := jsonb_build_object(
        'trigger_type', 'status_change',
        'record_type', 'task',
        'record_id', NEW.id,
        'new_status', NEW.status,
        'old_status', OLD.status
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER task_automation_trigger
  AFTER UPDATE OF status ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION trigger_task_automation();
```

## Step 5: Add Automation UI
1. Create automation builder component
2. Allow users to:
   - Select trigger (status change, field update, etc.)
   - Define conditions
   - Define actions
   - Enable/disable automation
3. Show automation runs history

## Step 6: Add Settings Integration
1. Add automation to Settings page
2. Allow customization:
   - Which status is "Client Review"
   - What status to move to on "Accept"
   - What status to move to on "Comment"

## Step 7: Test Automation Flow
1. Create test automation
2. Trigger it manually
3. Verify conditions are checked
4. Verify actions are executed
5. Check automation_runs log
6. Test with different scenarios

## Step 8: Add Logging
Ensure every run is logged:
```sql
INSERT INTO automation_runs (
  automation_id,
  record_type,
  record_id,
  status,
  actor_id,
  reason,
  result
) VALUES (
  automation_id_here,
  'task',
  task_id_here,
  'success',
  user_id_here,
  'Status changed to client_review',
  '{"action": "notification_sent"}'::jsonb
);
```

## Step 9: Client Portal Integration
For Client Review workflow:
1. Detect "Client Review" status
2. Show Accept/Comment buttons
3. On Accept → trigger "next_status" automation
4. On Comment → trigger "prev_status" automation
5. Update revision_count

## Automation Types to Consider
- **Status Change**: When status changes to X, do Y
- **Assignment**: When assigned to user, notify them
- **Due Date**: When due date approaches, send reminder
- **Client Action**: When client accepts/comments, update status
- **Time-based**: Daily/weekly scheduled actions
- **Field Update**: When specific field changes

## Checklist
- [ ] Documentation updated
- [ ] Database schema for automation tracking
- [ ] Edge Function created (if complex logic)
- [ ] Database trigger added (if needed)
- [ ] Automation UI added
- [ ] Settings integration
- [ ] Logging implemented
- [ ] Test with different scenarios
- [ ] Error handling in place
