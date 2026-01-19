I will implement the requested fixes to finalize the MeetingSheet functionality.

### 1. Wire "Add/Upload" Buttons
**Files:** `MeetingSheet.tsx`, `MeetingAttendees.tsx`, `MeetingAssets.tsx`
- **Action:**
  - Create handler functions in `MeetingSheet` (currently placeholders showing a Toast info message).
  - Pass these handlers (`onAddAttendee`, `onUploadAsset`) to the child components.
  - Bind the handlers to the "Add" and "Upload" buttons.

### 2. Fix Avatar Display
**File:** `MeetingAttendees.tsx`
- **Action:**
  - Replace the custom `div` implementation with the standard Shadcn `Avatar` component.
  - Ensure `AvatarImage` correctly uses `attendee.user.avatar_url`.
  - Add `AvatarFallback` for users without images.

### 3. Improve Meeting Notes UX
**File:** `MeetingNotes.tsx`
- **Action:**
  - Replace the `<Editor>` component (which behaves like a single-line input) with a standard `<Textarea>`.
  - Apply `min-h-[300px]` and `whitespace-pre-wrap` classes to ensure plenty of writing space and correct line break handling.
  - Update the placeholder text to suggest bullet points.