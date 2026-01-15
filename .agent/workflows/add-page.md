---
description: Add a new page/route to the application
---

# Add New Page Workflow

## Step 1: Document Page Specs
1. Update `docs-new/12_PAGE_SPECS.md`
2. Define:
   - Desktop layout
   - Mobile layout
   - Views/Tabs
   - Actions/Interactions
   - Permissions required

## Step 2: Plan Component Structure
1. Decide feature module: `web/src/features/{module}/`
2. Structure:
   ```
   features/{module}/
   ├── pages/
   │   └── {Module}Page.tsx
   ├── components/
   │   ├── {Component1}.tsx
   │   └── {Component2}.tsx
   ├── hooks/
   │   └── use{Module}.ts
   └── api/ (optional)
       └── {module}Api.ts
   ```

## Step 3: Create Page Component
1. Create in `features/{module}/pages/{Module}Page.tsx`
2. Follow pattern:
```tsx
import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';

export function {Module}Page() {
  return (
    <div className="flex flex-col h-full">
      <PageHeader 
        title="{Module}" 
        actions={<CreateButton />}
      />
      
      <div className="flex-1 overflow-y-auto p-4">
        {/* Page content */}
      </div>
    </div>
  );
}
```

## Step 4: Add Route
1. Update `web/src/App.tsx`
2. Add route inside `<ProtectedRoute>`:
```tsx
<Route path="/{route}" element={<{Module}Page />} />
```

## Step 5: Add Navigation Link
1. **Desktop**: Update `web/src/components/layout/DesktopSidebar.tsx`
2. **Mobile**: Update `web/src/components/layout/MobileBottomBar.tsx`
3. Add icon from lucide-react
4. Add active state styling

## Step 6: Create Supporting Components
1. Create components in `features/{module}/components/`
2. Follow Record pattern if applicable:
   - Header
   - Properties
   - Body
   - Comments/Activity

## Step 7: Add Data Fetching
1. Create hook in `features/{module}/hooks/use{Module}.ts`
2. Use Supabase client:
```tsx
import { supabase } from '@/lib/supabase';

export function use{Module}() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch{Module}() {
      const { data, error } = await supabase
        .from('{table}')
        .select('*');
      
      if (!error) setData(data);
      setLoading(false);
    }
    fetch{Module}();
  }, []);

  return { data, loading };
}
```

## Step 8: Handle Permissions
1. Check user role/permissions
2. Hide/disable features based on RBAC
3. Use workspace context if needed

## Step 9: Mobile Optimization
1. Test responsive layout
2. Ensure touch targets are 44px minimum
3. Add mobile-specific bottom sheet/modals
4. Test on actual mobile viewport

## Step 10: Quality Check
// turbo
```
npm run lint
```

// turbo
```
npx tsc --noEmit
```

// turbo
```
npm run build
```

## Checklist
- [ ] Documentation updated in PAGE_SPECS
- [ ] Page component created
- [ ] Route added to App.tsx
- [ ] Navigation links added (Desktop + Mobile)
- [ ] Data fetching implemented
- [ ] Loading/Error states handled
- [ ] Permissions checked
- [ ] Mobile responsive
- [ ] Lint/TypeScript passes
- [ ] Build succeeds
