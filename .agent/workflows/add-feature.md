---
description: Add a new feature following the project workflow loop
---

# Add New Feature Workflow

Follow this loop for any new feature or flow in the project.

## Step 1: Update Documentation First
1. Navigate to `docs-new/` directory
2. Update relevant documentation files:
   - Vision/Goals (if needed)
   - Information Architecture (if adding new page/module)
   - Page Specs (UI requirements)
   - Record Model (if new entity)
   - Properties (custom properties needed)
   - Automations (if triggers/actions needed)
   - RBAC (permissions required)
3. Document:
   - Feature objective and flow
   - Required permissions and roles
   - Status states and transitions
   - Edge cases and error handling

## Step 2: Define Contract
1. Define required data structures:
   - Database schema (tables, columns, types)
   - API endpoints or Edge Functions
   - Events and triggers
   - TypeScript types
2. Document in implementation plan if complex

## Step 3: Database First (Core)
1. Create migration SQL file in `supabase/scripts/`
2. Define tables with:
   - UUID primary keys
   - created_at/updated_at timestamps
   - Soft delete (archived_at) if needed
   - Proper indexes for performance
3. Add RLS policies (MANDATORY for workspace data)
4. Add audit events if needed
5. Add triggers (updated_at, etc.)
6. Test migration locally

## Step 4: API/Backend
1. For operations that can't be done directly from frontend:
   - Create Edge Function in `supabase/functions/`
   - Implement business logic
   - Add error handling
   - Test with curl or Postman
2. Update TypeScript types in `web/src/types/`

## Step 5: Frontend Implementation
1. Create/update components in `web/src/`
2. Follow patterns:
   - Features: `features/{module}/`
   - Shared components: `components/`
   - Hooks: `hooks/`
3. Connect to API/Database
4. Manage state properly
5. Handle loading/error states

## Step 6: Quality Check
1. Run lint:
// turbo
```
npm run lint
```

2. Run typecheck:
// turbo
```
npx tsc --noEmit
```

3. Run build:
// turbo
```
npm run build
```

4. Test manually (especially RLS and permissions)
5. Run e2e tests if available:
```
npx playwright test
```

## Step 7: Review Security
1. Check RLS policies are in place
2. Verify workspace/client scoping
3. Test with different roles
4. Ensure no secrets in code

## Notes
- Documentation MUST be updated before code
- RLS is MANDATORY for all workspace data
- Every feature needs security review
- Test with different user roles
