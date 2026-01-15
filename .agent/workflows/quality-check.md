---
description: Run quality checks before committing code
---

# Quality Check Workflow

Run these checks before any commit or merge.

## Step 1: Lint Check
Check code style and catch common errors.

// turbo
```
cd web && npm run lint
```

Fix any errors before proceeding.

## Step 2: TypeScript Type Check
Ensure no type errors exist.

// turbo
```
cd web && npx tsc --noEmit
```

Fix all type errors. No `any` types without justification.

## Step 3: Build Check
Ensure the application builds successfully.

// turbo
```
cd web && npm run build
```

Build must succeed without errors.

## Step 4: Database RLS Review
For any database changes:
1. Check that RLS is enabled on all tables
2. Verify workspace_id filtering in policies
3. Test policies with different user roles
4. Ensure client-scoped access works

## Step 5: Security Review
- [ ] No secrets/tokens in code
- [ ] No console.logs with sensitive data
- [ ] RLS policies are correct
- [ ] Input validation is in place
- [ ] Error messages don't leak sensitive info

## Step 6: Manual Testing
Test the feature manually:
1. Test happy path
2. Test with different user roles
3. Test edge cases
4. Test error handling
5. Test on mobile viewport

## Step 7: E2E Tests (if available)
Run Playwright tests for critical flows.

```
cd web && npx playwright test
```

## Step 8: Performance Check
- [ ] No unnecessary re-renders
- [ ] Large lists use virtualization
- [ ] Images are optimized
- [ ] No N+1 queries
- [ ] Loading states are shown

## Quick Checklist
Before committing, ensure:
- [ ] `npm run lint` passes
- [ ] `npx tsc --noEmit` passes
- [ ] `npm run build` succeeds
- [ ] RLS policies reviewed (if DB changes)
- [ ] No secrets in code
- [ ] Manual testing done
- [ ] Mobile responsive
- [ ] All edge cases handled

## For Critical Features
Additionally run:
- [ ] E2E tests pass
- [ ] Performance profiled
- [ ] Accessibility checked
- [ ] Documentation updated
