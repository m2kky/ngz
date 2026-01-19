# Onboarding Verification Script

## Prerequisites
- User must be logged in (use `useAuth` mock or real login).
- Database migration `20260118_fix_onboarding_and_rpc.sql` must be applied.

## Test Case 1: Create Workspace (Happy Path)
1.  Navigate to `/onboarding`.
2.  Click "Create Workspace".
3.  **Step 1 (Workspace)**:
    -   Enter Name: "Test Corp".
    -   Select "Private".
    -   Click "Next".
    -   *Expected*: Workspace created in DB. `workspace_members` has current user as Owner. `roles` created (Owner, Admin, Member).
4.  **Step 2 (Client)**:
    -   Enter Name: "Test Client".
    -   Click "Next".
    -   *Expected*: Client created in DB linked to Workspace.
5.  **Step 3 (Project)**:
    -   Enter Name: "Test Project".
    -   Click "Next".
    -   *Expected*: Project created in DB linked to Client.
6.  **Step 4 (Task)**:
    -   Enter Title: "Test Task".
    -   Click "Complete".
    -   *Expected*: Task created in DB linked to Project.
7.  **Step 5 (Complete)**:
    -   Click "Go to Dashboard".
    -   *Expected*: Redirect to `/`.

## Test Case 2: Join Workspace (Invite Token)
1.  **Setup**:
    -   Admin creates an invite in DB (`workspace_invites`) for a workspace.
    -   Get the `token`.
2.  **Execution**:
    -   Navigate to `/onboarding`.
    -   Click "Join Workspace".
    -   Enter Workspace ID and Token.
    -   Click "Join".
3.  **Verification**:
    -   *Expected*: User added to `workspace_members` with correct `role_id`.
    -   *Expected*: Invite status updated to `ACCEPTED`.
    -   *Expected*: Redirect to `/`.

## Test Case 3: Join Public Workspace
1.  **Setup**:
    -   Create a "Public" workspace.
    -   Get ID.
2.  **Execution**:
    -   Navigate to `/onboarding`.
    -   Click "Join Workspace".
    -   Enter Workspace ID (leave token empty).
    -   Click "Join".
3.  **Verification**:
    -   *Expected*: User added to `workspace_members` with 'Member' role.
    -   *Expected*: Redirect to `/`.
