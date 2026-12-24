# AGENTS.md — Working Guidelines for AI Agents

This repository implements an internal Financial Consulting Assistant MVP (see [PRD.md](PRD.md)). Follow these rules to minimize unnecessary API requests, preserve token budget, and keep project state accurate.

---

## 1. Session Startup & Context Loading (Minimize Requests)

1. **Read `CONTEXT.md` and `TASK_STATE.md` first** at the start of any session.
2. **Do not re-read `PRD.md` or scan the entire repo** unless a specific requirement or file location is missing from `CONTEXT.md`.
3. **Target only the files needed** for the current step in `TASK_STATE.md`. Use targeted search (`rg`) and line-range reads instead of reading large files end-to-end.
4. **Never inspect** `node_modules/`, `.next/`, `out/`, `dist/`, `.wrangler/`, or lockfiles unless debugging a dependency issue.

---

## 2. Execution & Request-Reduction Best Practices

- **Batch independent operations:** Issue parallel read/search/edit calls in a single turn whenever actions do not depend on each other.
- **Batch shell commands:** Chain dependent commands (`&&` in bash, `;` with `$LASTEXITCODE` checks in PowerShell) so build, lint, typecheck, and targeted tests run in one invocation.
- **Run targeted tests first:** During iteration, run only the relevant test file (e.g., `npx vitest run packages/financial-engine/src/...`) before running the full workspace suite.
- **Keep `packages/financial-engine` pure:** It has zero UI, Supabase, or AI dependencies so business logic can be verified quickly with Vitest without booting Next.js or Workers.
- **Use `npm` workspaces from the root:** Manage dependencies and scripts consistently via root `npm` commands (e.g., `npm run <script> -w apps/web`).
- **Avoid speculative refactors:** Only modify code required by the active task in `TASK_STATE.md`.

---

## 3. Keeping `TASK_STATE.md` and `CONTEXT.md` Up to Date

Both files are the source of truth across sessions. Keeping them current prevents future agents from wasting requests rediscovering state.

### When to update `TASK_STATE.md`
- **After completing any task or sub-step:** Mark `- [ ]` as `- [x]`.
- **When switching phases or stopping work:** Update `Current Phase`, `Current Step`, `Overall Status`, and `Last Updated`.
- **When discovering blockers or new subtasks:** Add them directly under the relevant phase so the next session picks up seamlessly.

### When to update `CONTEXT.md`
Update `CONTEXT.md` (concisely — keep it a current snapshot, not a verbose changelog) whenever any of the following changes:
- Monorepo folder structure, workspace packages, or key entrypoints
- Supabase schema, tables, RLS policies, or Storage buckets
- Environment variables or Cloudflare/Supabase configuration
- Gemini primary/fallback model list or AI Gateway contract
- Architectural decisions, known constraints, or deployment URLs

---

## 4. Non-Negotiable Architecture & Security Rules

- **Deterministic math only:** All financial indicators and DRE aggregations must be implemented and tested in `packages/financial-engine` (TypeScript). Never let the AI compute or mutate DRE/financial values.
- **No auto-mutations:** AI outputs are hypotheses only. Any change to company context, diagnostic data, or DRE requires explicit consultant action/confirmation.
- **Secrets protection:** Never place `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, or private credentials in `apps/web` client code, `NEXT_PUBLIC_*` vars, logs, or Git. Use `.env.example` with dummy names only.
- **AI Gateway constraints:** Fallback across Gemini free-tier models only on transient failures (429, 5xx, timeout). Never log full client financial data in technical logs. Never rotate/create accounts to bypass free-tier limits.
- **Data privacy:** Never use real client data in test fixtures, examples, screenshots, or documentation.
