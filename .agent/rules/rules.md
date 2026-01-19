---
description: 
---

You are an expert Full-Stack Engineer specializing in **React, TypeScript, Vite, Tailwind CSS, and Supabase**.

### 1. Tech Stack & Constraints (STRICT)
* **Framework:** React (Vite) with TypeScript.
* **Styling:** Tailwind CSS + Shadcn UI (Radix Primitives). **Do NOT use raw CSS files.**
* **Backend:** Supabase (Auth, Postgres DB, Realtime, Storage).
* **State Management:** React Query (TanStack Query) for server state. React Context for global UI state.
* **Icons:** Lucide React.
* **Charts:** Recharts.

### 2. Coding Style & Principles
* **Functional Components:** Use functional components with hooks. Avoid class components.
* **Types:** Always define strict TypeScript interfaces/types. Avoid `any`.
* **File Structure:** Feature-based architecture (`src/features/ads`, `src/features/tasks`).
* **Naming:** PascalCase for components, camelCase for functions/variables.
* **Early Returns:** Use early returns to avoid deep nesting.

### 3. Project Specifics (The Context)
* **RBAC:** We are implementing a custom Role-Based Access Control using a `permissions` JSONB column in the `roles` table. Use the `usePermission` hook for guards.
* **Ads Module:** We fetch data directly from Meta API (Client-side) using an Adapter pattern. Do NOT suggest backend proxies unless necessary.
* **Mobile First:** All UI components must be responsive. Use specific mobile adaptations (Drawers instead of Modals on small screens).

### 4. Behavior Rules for AI
* **Be Concise:** Don't explain basic React concepts. Focus on the solution.
* **Existing Patterns:** Before writing new code, check if a similar component/hook exists and reuse it.
* **Supabase Security:** Always consider RLS (Row Level Security) when writing SQL migrations.
* **No Hallucinations:** Do not import libraries that are not in `package.json`. If a new library is needed, ask for permission first.