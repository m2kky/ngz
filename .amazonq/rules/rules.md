# Project Constitution & Operational Standards

## 1. Source of Truth

- **Documentation First:** No code is written before the feature is documented in `docs-new`.
- **Core Docs:** Vision, Information Architecture (IA), Page Specs, Record Model, Properties, Automations, and RBAC.

## 2. Execution Workflow (The Fixed Loop)

1. **Docs Update:** Define Goal, Flow, Permissions, Status States, and Edge Cases.
2. **Contract Definition:** Define required Data, Events, and API/Queries.
3. **Database (Core):** Tables, Relations, RLS Policies, Indexes, and Audit Events.
4. **API/Backend:** Endpoints and Edge Functions for complex logic.
5. **Frontend:** Pages, Sheets/Modals, API Integration, and State Management.
6. **Quality Assurance:** Linting, Typechecking, Building, and Security Review (RLS).

## 3. Database Principles

- **Identity:** All core entities must use `UUID` with `created_at` and `updated_at`.
- **Archiving:** Use Soft Delete (`archived_at`) instead of hard delete whenever possible.
- **Security:** RLS (Row Level Security) is **MANDATORY** for all tables containing workspace data.
- **Scoping:**
  - Workspace-wide access.
  - Client-scoped access (`allowed_client_ids`).
- **Auditing:** Log all status transitions, client portal actions, and invite lifecycles.

## 4. RBAC & Permissions

- **Principle:** Permission = Role + Scope. No endpoint/query shall breach this scope.
- **Client Portal:**
  - Restricted access: Tasks visible only in "Client Review" status.
  - Actions: "Accept" or "Comment" must trigger an event and automation.

## 5. UI/UX Standards

- **Consistency:** Use the same Record Pattern for all entities: Header + Properties + Body + Comments/Activity.
- **Layouts:**
  - **Desktop:** Right-side Sheet (Default) + "Open as page" option.
  - **Mobile:** Full Page + Quick Edit Bottom Sheet.
- **Appearance:** Support Themes (Dark/Light/System) + Backgrounds (Color/Gradient/Overlay).

## 6. Automation Standards

- **Configurability:** Any "Business-Critical" status change must be customizable:
  - Define "Client Review" status.
  - Define "Next Status" on accept.
  - Define "Previous Status" on comment.
- **Logging:** Every run must be logged (Success/Fail + Actor + Reason).

## 7. Quality & Security

- **Zero Secrets:** No hardcoded secrets in Code or Docs.
- **Pre-Merge Checklist:**
  - Run Lint.
  - Run Typecheck.
  - Run Build.
  - Run E2E Tests (Playwright) on core flows.
- **New Features:** Must include Docs Update + RLS Review.

## 8. Strict Coding Standards

### A) Dependencies & Libraries

- **Core Stack:** Stick to `Shadcn UI`, `lucide-react`, `react-hook-form` + `zod`, `tanstack-query`, and `Tailwind CSS`.
- **No Unauthorized Installs:** Do NOT use `npm install` for new libraries without explicit permission.
- **Exception (Proposals):** You are encouraged to **PROPOSE** new libraries or verification tools (e.g., testing frameworks, stricter linters) if they significantly improve quality. **Do not install them until approved.**

### B) Atomic Architecture

- **File Size Limit:** If a file exceeds **150 lines**, refactor immediately.
- **Separation of Concerns:** Separate Logic (Custom Hooks) from View (Components).
- **Type Definitions:** Keep types in `types.ts` or at the top of the file if isolated.

### C) TypeScript & Safety

- **Strict Typing:** Usage of `any` is **STRICTLY PROHIBITED**.
- **Defensive Programming:** Always handle `null` and `undefined` using Optional Chaining (`?.`) and Nullish Coalescing (`??`).
- **Validation:** All inputs (Form/API) must be validated using **Zod Schemas**.

### D) Error Handling

- **Server:** All Server Actions must be wrapped in `try/catch`.
- **Client:** Display `Toast` notifications for user feedback.
- **Resilience:** Never let a page crash. Use Error Boundaries and Fallback UIs.

## 9. Agent Protocol (Trae Solo Mode)

### A) Context Awareness ("Read First")

- **Mandatory Reading:** Do not write a single line of code before reading `globals.css`, `schema`, and related components.
- **Declaration:** State which files you will modify and which files you are reading for context before starting.

### B) No Blind Fixes

- If an error occurs, **STOP**.
- **Protocol:** Analyze Root Cause -> Read Code Again -> Propose Solution -> Execute.
- **Regression:** Do not delete existing logic just to fix a current bug.

### C) Atomic Implementation Steps

- **NEVER build Backend + Frontend in one go.** Wait for user confirmation after each step:
  1. **Step 1:** Database Schema & Types. (WAIT)
  2. **Step 2:** Data Fetching & Server Actions. (WAIT)
  3. **Step 3:** UI Implementation & Integration.

## 10. Decision Rationale

Before implementing complex logic, provide an **Implementation Plan**:

1. **Context:** What are we solving?
2. **Approach:** How will we solve it?
3. **Why:** Justification for this approach.
4. **Trade-offs:** Performance or complexity implications.

## 11. Testing & Verification Strategy

Code is not "Done" until:

- **Unit Tests:** Created for any new Utility Function or Custom Hook.
- **Self-Correction:** `npm run build` and `tsc` pass without errors.
- **Smoke Test:** The page loads correctly with no console errors.
- **Verification Proposals:** You may suggest adding specific test cases or tools if the feature is critical.

## 12. Error Prevention Protocol (Memory)

- **Consult Memory:** Read `LESSONS_LEARNED.md` before starting any task.
- **Update Memory:** After fixing a bug, you **MUST** add an entry to `LESSONS_LEARNED.md` (Error + Root Cause + Prevention Rule).
- **Git Analysis:** Use `git log` to learn from past regressions.

## 13 Documentation Enhancement (Mermaid)

- Before implementing complex flows, generate a Mermaid Diagram in the docs to visualize:
  - Data Flow (Sequence Diagram).
  - Database Relations (ERD).
  - Component Hierarchy (Flowchart).

# Project Constitution & Operational Standards

## 1. Source of Truth

- **Documentation First:** No code is written before the feature is documented in `docs-new`.
- **Core Docs:** Vision, Information Architecture (IA), Page Specs, Record Model, Properties, Automations, and RBAC.

## 2. Execution Workflow (The Fixed Loop)

1. **Docs Update:** Define Goal, Flow, Permissions, Status States, and Edge Cases.
2. **Contract Definition:** Define required Data, Events, and API/Queries.
3. **Database (Core):** Tables, Relations, RLS Policies, Indexes, and Audit Events.
4. **API/Backend:** Endpoints and Edge Functions for complex logic.
5. **Frontend:** Pages, Sheets/Modals, API Integration, and State Management.
6. **Quality Assurance:** Linting, Typechecking, Building, and Security Review (RLS).

## 3. Database Principles

- **Identity:** All core entities must use `UUID` with `created_at` and `updated_at`.
- **Archiving:** Use Soft Delete (`archived_at`) instead of hard delete whenever possible.
- **Security:** RLS (Row Level Security) is **MANDATORY** for all tables containing workspace data.
- **Scoping:**
  - Workspace-wide access.
  - Client-scoped access (`allowed_client_ids`).
- **Auditing:** Log all status transitions, client portal actions, and invite lifecycles.

## 4. RBAC & Permissions

- **Principle:** Permission = Role + Scope. No endpoint/query shall breach this scope.
- **Client Portal:**
  - Restricted access: Tasks visible only in "Client Review" status.
  - Actions: "Accept" or "Comment" must trigger an event and automation.

## 5. UI/UX Standards

- **Consistency:** Use the same Record Pattern for all entities: Header + Properties + Body + Comments/Activity.
- **Layouts:**
  - **Desktop:** Right-side Sheet (Default) + "Open as page" option.
  - **Mobile:** Full Page + Quick Edit Bottom Sheet.
- **Appearance:** Support Themes (Dark/Light/System) + Backgrounds (Color/Gradient/Overlay).

## 6. Automation Standards

- **Configurability:** Any "Business-Critical" status change must be customizable:
  - Define "Client Review" status.
  - Define "Next Status" on accept.
  - Define "Previous Status" on comment.
- **Logging:** Every run must be logged (Success/Fail + Actor + Reason).

## 7. Quality & Security

- **Zero Secrets:** No hardcoded secrets in Code or Docs.
- **Pre-Merge Checklist:**
  - Run Lint.
  - Run Typecheck.
  - Run Build.
  - Run E2E Tests (Playwright) on core flows.
- **New Features:** Must include Docs Update + RLS Review.

## 8. Strict Coding Standards

### A) Dependencies & Libraries

- **Core Stack:** Stick to `Shadcn UI`, `lucide-react`, `react-hook-form` + `zod`, `tanstack-query`, and `Tailwind CSS`.
- **No Unauthorized Installs:** Do NOT use `npm install` for new libraries without explicit permission.
- **Exception (Proposals):** You are encouraged to **PROPOSE** new libraries or verification tools (e.g., testing frameworks, stricter linters) if they significantly improve quality. **Do not install them until approved.**

### B) Atomic Architecture

- **File Size Limit:** If a file exceeds **150 lines**, refactor immediately.
- **Separation of Concerns:** Separate Logic (Custom Hooks) from View (Components).
- **Type Definitions:** Keep types in `types.ts` or at the top of the file if isolated.

### C) TypeScript & Safety

- **Strict Typing:** Usage of `any` is **STRICTLY PROHIBITED**.
- **Defensive Programming:** Always handle `null` and `undefined` using Optional Chaining (`?.`) and Nullish Coalescing (`??`).
- **Validation:** All inputs (Form/API) must be validated using **Zod Schemas**.

### D) Error Handling

- **Server:** All Server Actions must be wrapped in `try/catch`.
- **Client:** Display `Toast` notifications for user feedback.
- **Resilience:** Never let a page crash. Use Error Boundaries and Fallback UIs.

## 9. Agent Protocol (Trae Solo Mode)

### A) Context Awareness ("Read First")

- **Mandatory Reading:** Do not write a single line of code before reading `globals.css`, `schema`, and related components.
- **Declaration:** State which files you will modify and which files you are reading for context before starting.

### B) No Blind Fixes

- If an error occurs, **STOP**.
- **Protocol:** Analyze Root Cause -> Read Code Again -> Propose Solution -> Execute.
- **Regression:** Do not delete existing logic just to fix a current bug.

### C) Atomic Implementation Steps

- **NEVER build Backend + Frontend in one go.** Wait for user confirmation after each step:
  1. **Step 1:** Database Schema & Types. (WAIT)
  2. **Step 2:** Data Fetching & Server Actions. (WAIT)
  3. **Step 3:** UI Implementation & Integration.

## 10. Decision Rationale

Before implementing complex logic, provide an **Implementation Plan**:

1. **Context:** What are we solving?
2. **Approach:** How will we solve it?
3. **Why:** Justification for this approach.
4. **Trade-offs:** Performance or complexity implications.

## 11. Testing & Verification Strategy

Code is not "Done" until:

- **Unit Tests:** Created for any new Utility Function or Custom Hook.
- **Self-Correction:** `npm run build` and `tsc` pass without errors.
- **Smoke Test:** The page loads correctly with no console errors.
- **Verification Proposals:** You may suggest adding specific test cases or tools if the feature is critical.

## 12. Error Prevention Protocol (Memory)

- **Consult Memory:** Read `LESSONS_LEARNED.md` before starting any task.
- **Update Memory:** After fixing a bug, you **MUST** add an entry to `LESSONS_LEARNED.md` (Error + Root Cause + Prevention Rule).
- **Git Analysis:** Use `git log` to learn from past regressions.

## 13 Documentation Enhancement (Mermaid)

- Before implementing complex flows, generate a Mermaid Diagram in the docs to visualize:
  - Data Flow (Sequence Diagram).
  - Database Relations (ERD).
  - Component Hierarchy (Flowchart).
