# Project Rules

## 8) Coding Standards & Implementation (Stack-Specific)
- No New Libs: Do NOT use `npm install` without explicit permission. Use `shadcn/ui`, `lucide-react`, `react-hook-form` + `zod`, `tanstack-query`, and `Tailwind CSS`.
- Atomic Files: If a file exceeds 150 lines, refactor immediately. Split Logic (Hooks) from View (Components).
- Strict TypeScript: No `any`. Define Interfaces for all DB returns. Use Zod for all inputs.
- Error Handling: Wrap Server Actions in `try/catch`. Show Toasts for UI feedback. Never leave a page to crash (use Error Boundaries).

## 9) Agent Protocol (Trae Solo Mode Rules)
- Read First: Do not write code before reading `globals.css`, `tailwind.config`, and related Schema/Components.
- Step-by-Step: Never build Backend + Frontend at once. Wait for confirmation after each step:
  1. DB Schema & Types.
  2. Server Actions/API.
  3. UI Implementation.
- Rationale: Before any complex logic, state: "Context -> Approach -> Why -> Trade-offs".
- Self-Correction: Run `npm run build` or `typecheck` before telling me you are done. If it fails, document why in `LESSONS_LEARNED.md` and fix it.

## 10) Error Prevention Protocol
- Before starting any task, READ `LESSONS_LEARNED.md`.
- After fixing any error, you MUST update `LESSONS_LEARNED.md` with the root cause and the prevention rule.

