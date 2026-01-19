I will proceed with the approved plan.

### 1. Scaffold `useDataViewConfig` Hook
**File:** `src/components/views/hooks/useDataViewConfig.ts`
- Implement state management for `viewType`, `visibility`, and `grouping`.
- Use `localStorage` for persistence.

### 2. Build `DataViewToolbar` Component
**File:** `src/components/views/DataViewToolbar.tsx`
- Implement view switching using `Tabs`.
- Implement property visibility toggling using `Popover` and `Checkbox`.
- Accept controlled props for state.

### 3. Update `DataTable` Component
**File:** `src/components/views/DataTable/index.tsx`
- Remove internal visibility state.
- Accept controlled `columnVisibility` prop.

### 4. Refactor `TasksPage`
**File:** `src/features/tasks/pages/TasksPage.tsx`
- Integrate `useDataViewConfig`.
- Implement `DataViewToolbar`.
- Pass state to `DataTable` and `KanbanBoard`.