I will update `d:\ngz\.trae\rules\LESSONS_LEARNED.md` to append the **Approved Syntax & Patterns Reference** section.

## Content to Append

```markdown
## 🛠️ Approved Syntax & Patterns Reference

### 1. Strict Supabase Typing
**Rule:** Always use the `Database` generated types. Never cast to `any`.

**✅ Do This:**
```typescript
import type { Database } from '@/types/supabase';
type Meeting = Database['public']['Tables']['meetings']['Row'];
type UpdatePayload = Partial<Database['public']['Tables']['meetings']['Update']>;

const { data } = await supabase
  .from('meetings')
  .select('*')
  .returns<Meeting[]>();
```

**❌ Don't Do This:**
```typescript
// ❌ Avoid any
const { data } = await supabase.from('meetings').select('*') as any;

// ❌ Avoid manual interfaces that drift from DB
interface Meeting { id: string; title: string; }
```

### 2. Atomic Component Imports (Orchestrator Pattern)
**Rule:** Large components (Dialogs/Sheets/Pages) should only import and arrange smaller atomic components.

**✅ Do This:**
```typescript
// SettingsDialog.tsx
import { ProfileTab } from './tabs/ProfileTab';
import { BillingTab } from './tabs/BillingTab';

export function SettingsDialog() {
  return (
    <Tabs>
      <TabsContent value="profile"><ProfileTab /></TabsContent>
      <TabsContent value="billing"><BillingTab /></TabsContent>
    </Tabs>
  );
}
```

**❌ Don't Do This:**
```typescript
// ❌ "God Component" with inline logic
export function SettingsDialog() {
  const { profile } = useProfile(); // Logic leak
  return (
    <div>
      {/* 200 lines of profile JSX */}
      {/* 200 lines of billing JSX */}
    </div>
  );
}
```

### 3. Server Action Error Handling
**Rule:** All Server Actions must catch errors and return a standardized safe message.

**✅ Do This:**
```typescript
import { getErrorMessage } from '@/lib/utils';

export async function createItem(data: FormData) {
  try {
    // ... logic
    return { success: true };
  } catch (err) {
    console.error('Create Item Error:', err);
    return { 
      success: false, 
      error: getErrorMessage(err) 
    };
  }
}
```

**❌ Don't Do This:**
```typescript
export async function createItem(data: FormData) {
  // ❌ No try/catch - crashes app on error
  await db.insert(data);
  
  // ❌ Returning raw error objects
  return { error: err }; 
}
```
```