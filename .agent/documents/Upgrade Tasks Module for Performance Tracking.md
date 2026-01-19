# Workflow & Performance Upgrade Plan

## 1. Database Migration
*   Create migration file `supabase/migrations/20260118000000_upgrade_tasks_workflow.sql`.
*   **Schema Changes:**
    *   Add `time_spent_minutes` (INTEGER, DEFAULT 0).
    *   Add `internal_revision_count` (INTEGER, DEFAULT 0).
    *   Add `phase` (TEXT).
*   **Execution:** Apply migration using Supabase CLI tools.

## 2. Frontend Implementation
### A. Create `TaskWorkflowControls.tsx`
*   **Location:** `src/features/tasks/components/TaskWorkflowControls.tsx`
*   **Features:**
    *   **Timer Controls:**
        *   State for `isPlaying`, `startTime`.
        *   On Stop: Calculate diff, update `tasks.time_spent_minutes`, insert `activity_logs`.
    *   **Review Controls (Manager Only):**
        *   Visible when `status === 'internal_review'`.
        *   **Approve:** Set status `client_review` (or `approved`).
        *   **Reject:** Increment `internal_revision_count`, set status `in_progress`, prompt for reason, log to `activity_logs`.

### B. Integrate with `RecordSheet.tsx`
*   Import `TaskWorkflowControls`.
*   Render conditionally: `if (table === 'tasks')`.
*   Add **Performance Badge** in the header/meta section displaying time and revisions.

## 3. Data & Types
*   Ensure Supabase types are updated or extended locally if generation isn't automatic in this environment.
*   Define specific Activity Log action types: `timer_start`, `timer_stop`, `internal_approval`, `internal_rejection`.

## 4. Verification
*   Verify database schema changes.
*   Test Timer: Start/Stop -> Check DB update -> Check Activity Log.
*   Test Approval Loop:
    *   Reject -> Check status change, revision count increment, log entry.
    *   Approve -> Check status change.
