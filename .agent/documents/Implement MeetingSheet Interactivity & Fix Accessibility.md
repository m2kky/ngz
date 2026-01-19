I will implement the approved plan with the specific details provided.

### 1. Fix Accessibility (Quick Fix)
**File:** `src/features/meetings/components/MeetingSheet.tsx`
- **Action:** Add `<SheetTitle className="sr-only">Meeting Details</SheetTitle>` and `<SheetDescription className="sr-only">Manage meeting details</SheetDescription>` inside `SheetContent`.

### 2. Implement "Add Attendee" (Logic)
**Files:** `MeetingAttendees.tsx`, `MeetingSheet.tsx`
- **UI:** In `MeetingAttendees.tsx`, use `Command` inside a `Popover` for user search.
- **Filter:** Filter out users who are already attendees (compare `user.id` vs `attendee.user_id`).
- **Feedback:** Show a "Success" toast immediately after selection.
- **Logic:** `handleAddAttendee` in `MeetingSheet` inserts into `meeting_attendees` and refetches.

### 3. Implement "Upload Asset" (Full Stack)
**Files:** Database, `useMeetings.ts`, `MeetingAssets.tsx`
- **SQL Migration:** Execute the provided SQL to create `meeting_assets` table with RLS policies.
- **Type:** Update `Meeting` type in `useMeetings.ts` to include `meeting_assets`.
- **UI:** In `MeetingAssets.tsx`, add hidden file input.
- **Logic:** Handle file selection -> Upload to `attachments` bucket -> Insert into `meeting_assets` -> Trigger refetch.