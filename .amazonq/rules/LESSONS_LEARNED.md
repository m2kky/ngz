# Lessons Learned & Error Log

> Read this before every task to avoid repeating mistakes. Reset per Rule #12.

## Critical Patterns to Avoid

1. **Database/RLS:** All Supabase hooks must be typed with `Database`, avoid `(as any)`, and filter by `workspace_id` for multi-tenant safety.
2. **Client vs Server & Accessibility:** Server Actions require `try/catch` with safe messages; Dialog/Sheet must include Title + Description.
3. **TypeScript Safety:** Treat caught errors as `unknown`; derive messages safely; no `any` in signatures or casts.

## Refactoring Patterns

- **Pattern:** Large "Sheet" components should act as Orchestrators only.

  - **Action:** Extract logical sections (Header, Notes, etc.) into `src/features/[feature]/components/` or `src/components/records/[feature]/`.
  - **Benefit:** Reduces file size and isolates re-renders.
- **Pattern:** Complex Dialogs (like Settings) must use "Tab Extraction".

  - **Action:** Each tab gets its own component file (e.g., `ProfileSettings.tsx`).
  - **Rule:** Logic specific to that tab (e.g., `useProfile`) moves inside the tab component, not the parent dialog.
  - **Benefit:** Isolates complexity, enables lazy loading, and prevents "God Component" state bloat.

## Incident Log


| Date       | Error Type                   | Root Cause                                                | Fix Applied                                                                        | Prevention Rule                                                                                                                |
| ---------- | ---------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 2026-01-17 | Supabase Hook Typing         | Using`(supabase.from(...) as any)` caused untyped results | Refactored useUpdateRecord/useDeleteRecord to generic typed mapping with`Database` | Create a mapping type from`RecordType` → table name, and use `Partial<Database['public']['Tables'][T]['Update']>` for updates |
| 2026-01-17 | Server Action Error Handling | Server action`create-task.ts` lacked `try/catch`          | Added`try/catch` and standardized `getErrorMessage(err: unknown)`                  | All server actions must wrap logic with`try/catch` and log safe messages                                                       |
| 2026-01-17 | Zod Error Handling           | Accessing`result.error.errors` without check caused crash | Added defensive check`if (result.error && Array.isArray(result.error.errors))`     | Always verify error structure in`safeParse` failure blocks before iterating                                                    |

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

### 4. Complex Form UX Patterns

**Rule:** Prioritize standard UI components over raw inputs for complex data types.

**✅ Do This:**

- **Time Selection:** Use a `Select` dropdown with 15-min increments (easier than native mobile time pickers).
- **Multi-Select:** Use `Command` + `Popover` with "Chips" for items like Attendees or Tags.
- **Auto-Linking:** If Field A (Project) determines Field B (Client), auto-fill Field B but keep it editable.

```typescript
// Example: Auto-link Client when Project changes
useEffect(() => {
  if (projectId) {
    const project = projects.find(p => p.id === projectId);
    if (project?.client_id) setClientId(project.client_id);
  }
}, [projectId]);
```

### 5. Zod Validation Safety

**Rule:** When handling `safeParse` results, always defensive check `result.error` structure before iterating.

**✅ Do This:**

```typescript
const result = schema.safeParse(data);
if (!result.success) {
  // Defensive check
  if (result.error && Array.isArray(result.error.errors)) {
    result.error.errors.forEach(err => {
      // Handle error
    });
  }
}
```

**❌ Don't Do This:**

```typescript
if (!result.success) {
  // ❌ May crash if result.error is undefined
  result.error.errors.forEach(err => { ... });
}
```


### 🛠️ Supabase & Backend

1. Storage RLS Pattern : Creating a bucket isn't enough. You must explicitly apply INSERT and SELECT policies to the storage.objects table.
   - Lesson: Skip ALTER TABLE ... ENABLE RLS on managed Supabase instances (it causes ownership errors) and focus on CREATE POLICY .
2. Deep Fetching Strategy : To display related data (like meeting attendees) efficiently, fetch nested relations in a single query rather than making separate calls.
   - Pattern: .select('*, meeting_attendees(user:users(full_name, avatar_url))')
3. UUID Sanitization : Select inputs often return string values like "none" or "undefined" . These must be converted to null before sending them to UUID fields in the database to avoid 400 errors.

### 🎨 Frontend & UX

4. Radix UI Accessibility : Components like Dialog and Sheet require <Title> and <Description> elements for screen readers.
   - Fix: If you don't want them visible, render them with a sr-only (screen reader only) class.
5. External Form Submission : You can place a Submit button outside the <form> tag (e.g., in a Modal Footer) by linking it using the form="form-id" attribute.
6. Z-Index Management : If Toasts or Notifications appear behind Modals, check the z-index . We standardized the Toaster to 99999 to ensuring visibility.

### 🏗️ Architecture

7. DataView Pattern : Centralize view configuration (View Type, Column Visibility, Grouping) in a shared hook ( useDataViewConfig ) rather than locking state inside individual components. This enables "Notion-like" flexibility where the same data can be viewed as a Table, Board, or Calendar seamlessly.
