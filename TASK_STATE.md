# TASK_STATE.md — Implementation Plan & Progress

**Current Phase:** 09 — Testing, Validation with Brother & Deploy (Stage 10 pt-BR localization complete)  
**Current Step:** Run E2E tests, security review, consultant validation, and Cloudflare deploy  
**Overall Status:** In Progress  
**Last Updated:** 2026-12-30  

> **Rule for Agents:** Update checkboxes (`[ ]` → `[x]`), `Current Phase`, `Current Step`, and `Last Updated` whenever a task or phase is completed, or before ending a session. Keep `CONTEXT.md` in sync with any architectural, schema, or environment changes.

---

## 01 — Project Structure, Next.js & TypeScript

- [x] Initialize root `package.json` with `npm` workspaces (`apps/web`, `apps/ai-gateway`, `packages/financial-engine`)
- [x] Configure root `.gitignore`, `.env.example`, `tsconfig.base.json`, ESLint, and Prettier
- [x] Scaffold `apps/web` with Next.js (App Router, TypeScript) configured for static export (`output: 'export'`) targeting Cloudflare Pages
- [x] Scaffold `packages/financial-engine` as a pure TypeScript package with `vitest` configured
- [x] Scaffold `apps/ai-gateway` as a TypeScript Cloudflare Worker project (`wrangler.toml`, `tsconfig.json`)
- [x] Configure root scripts (`dev`, `build`, `lint`, `typecheck`, `test`) and verify clean build + test run
- [x] Add Playwright configuration skeleton in `apps/web` for future E2E tests

---

## 02 — Base UI, Design System & Navigation Shell

> Built with **mock/static data** before backend and business-logic integrations so visual polish, layout, and navigation are locked early (see `CONTEXT.md` Section 5).

- [x] Configure design tokens & theme in `apps/web` (off-white `#ECECE7` canvas, `#FFFFFF` cards with `20px–24px` radius, primary deep purple `#5B21B6`/`#4C1D95`, `#111111` primary text, medium-gray secondary text)
- [x] Build floating sticky top header with top/side margins, semi-transparent backdrop blur on scroll, and 3 aligned blocks:
  - [x] Left: circular primary-purple logo + project name/subtitle
  - [x] Center: white pill nav container (`rounded-full`, `shadow-[0_8px_30px_rgba(0,0,0,0.06)]`) with icon tabs and optional numeric badges
  - [x] Right: compact pill search (`⌘K`), circular icon buttons (notifications with badge), user avatar, and primary purple `+ New` button
- [x] Implement smooth sliding active-tab indicator (`layoutId` via Framer Motion or CSS `transform`/`width` at `300ms cubic-bezier(0.22, 1, 0.36, 1)`)
- [x] Build reusable page shell (large title, subtle subtitle, right-aligned secondary action button)
- [x] Build segmented pill controls (internal metric/filter tabs on left + period selector on right) with interactive visual state switching
- [x] Build 4-card KPI grid (1st card inverted with primary purple background and white text; remaining 3 in white) using mock data
- [x] Build asymmetric 2-column chart grid (~2/3 left smooth area/line chart container, ~1/3 right rounded vertical bar chart highlighting latest bar in purple) with mock data and hover tooltips
- [x] Build floating dark/deep-purple bottom-center pill toast component (icon, short message, undo action)
- [x] Wire client-side tab navigation across placeholder routes/views (Overview/Dashboard, Companies, Diagnostics, DRE, Assistant) with static mock data

---

## 03 — Supabase, Authentication & Security

- [x] Initialize `supabase/config.toml` and `supabase/migrations` structure
- [x] Document required env vars in `.env.example` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`; keep `SUPABASE_SERVICE_ROLE_KEY` server-only and never in client bundle)
- [x] Design initial SQL migration (`supabase/migrations/20261224000000_initial_schema.sql`):
  - [x] `companies` (profile fields: name, segment, business_model, revenue, team_size, operation_notes, `user_id`)
  - [x] `diagnostic_imports` & `diagnostic_responses` (versioned form data, raw/reviewed state, `user_id`)
  - [x] `dre_imports`, `dre_lines`, & `account_mappings` (imported periods, raw accounts, mapped categories, validation status, `user_id`)
  - [x] `financial_snapshots` / computed indicator cache if needed (`user_id`)
  - [x] `conversations`, `messages`, & `investigation_notes` (hypotheses, findings, `user_id`)
- [x] Enable Row Level Security (RLS) on all tables with policies restricted to `auth.uid() = user_id`
- [x] Configure private Supabase Storage bucket (`client-files`) with owner-only RLS policies
- [x] Implement Supabase Auth in `apps/web` (`AuthProvider`, `LoginScreen`, protected `AppShell`, logout; public sign-up disabled in `supabase/config.toml`)
- [ ] Link live Supabase project, fill `apps/web/.env.local`, push migration, and verify RLS isolation with a real consultant account

---

## 04 — Company Registration & Diagnostic Form

- [x] Build Company CRUD UI & Supabase data layer in `apps/web` (create, edit, list/search, detail view)
- [x] Include company profile fields: segment (B2B, retail, services, etc.), business model, revenue, employee count, and operational description
- [x] Define versioned diagnostic questionnaire schema in TypeScript (`DIAGNOSTIC_FORM_VERSION = "v1.0"`)
- [x] Implement diagnostic form export:
  - [x] CSV export
  - [x] XLSX export
  - [x] Printable/readable PDF export
- [x] Implement diagnostic response import (CSV & XLSX parser + schema validation)
- [x] Build pre-save review UI allowing the consultant to inspect and adjust parsed diagnostic answers before persisting
- [x] Implement company data export (portable JSON bundle) and full company deletion (cascading DB records when Supabase is linked)

---

## 05 — Data Import & DRE Structuring

- [x] Define canonical internal DRE account structure/categories in TypeScript (`dre-schema.ts`)
- [x] Build DRE CSV/XLSX parser and normalizer (handles `R$`, Brazilian/US decimal formats, parentheses negatives, period fallback, and auto-category suggestions)
- [x] Build interactive account mapping UI (map imported DRE line items to internal categories)
- [x] Implement DRE validation rules (detect unmapped lines, missing gross revenue, sign inconsistencies, duplicate periods)
- [x] Build mandatory consultant review step before saving mapped DRE periods (blocks save when errors exist)
- [x] Display structured DRE view by company and period (`DreView.tsx`)

---

## 06 — Financial Engine & Indicators

- [x] Implement core deterministic financial calculations in `packages/financial-engine` (zero UI or AI dependencies)
- [x] Support partial/incomplete data gracefully (compute available indicators, clearly report missing inputs)
- [x] Return full provenance for every indicator (formula inputs + references to source DRE lines/values)
- [x] Write comprehensive `vitest` unit tests (standard cases, edge cases, zero/negative denominators, partial data — 5/5 passing)
- [x] Integrate `packages/financial-engine` into `apps/web` `DreView` with expandable drill-down to source values

---

## 07 — AI Gateway & Model Integration

- [x] Implement `apps/ai-gateway` Cloudflare Worker in TypeScript (`src/index.ts`, `src/auth.ts`, `src/gemini.ts`, `src/types.ts`)
- [x] Verify consultant authentication (validate Supabase Bearer JWT via `/auth/v1/user`) on every `/v1/chat` request
- [x] Integrate Google Gemini API with `GEMINI_API_KEY` stored exclusively as a Cloudflare Worker secret
- [x] Configure primary Gemini model and ordered fallback chain via `GEMINI_PRIMARY_MODEL` / `GEMINI_FALLBACK_MODELS`
- [x] Implement transient-failure-only fallback (triggers only on 429, 5xx, timeout, network error; never on 400/401/403/policy)
- [x] Add operational guardrails: 20s timeout, 32 KB payload limit, and sanitized structured logs (provider, model, latency, status, token counts — **never** full financial content)
- [x] Respect free-tier terms and quotas strictly (no account rotation or circumvention)
- [ ] Add automated unit/mocked integration tests for routing, fallback triggers, and auth rejection

---

## 08 — Conversational Assistant & History

- [x] Build context assembler in `apps/web` (`assistant-context.ts`) that selects minimal necessary company profile, calculated indicators, and investigation notes (stripping unnecessary PII/identifiers)
- [x] Display clear UI indicator/notice when company context is sent to an external AI provider
- [x] Enforce AI prompting & output rules: frame suggestions strictly as **hypotheses**, cite supporting data, explicitly state missing info, and never auto-modify DRE or financial data
- [x] Build per-company conversational assistant UI (`AssistantView.tsx`, supporting general analysis or focusing on a specific indicator)
- [x] Allow consultant to log newly gathered client information into company context so follow-up AI turns incorporate it
- [ ] Persist conversations, messages, and investigation notes directly to Supabase once live project is linked

---

## 09 — Testing, Validation with Brother & Deploy

- [ ] Write Playwright E2E tests for critical flows (auth, company CRUD, diagnostic export/import, DRE import/mapping, indicator calculation, AI chat with mocked gateway, export/delete)
- [ ] Run full security & privacy review (verify RLS, no secrets in git or client bundle, `.env.example` complete, no real client data in fixtures/docs)
- [ ] Conduct end-to-end validation session with consultant (brother) using a synthetic/realistic test case; log and resolve any usability or calculation issues
- [ ] Deploy `apps/ai-gateway` to Cloudflare Workers and configure production secrets
- [ ] Deploy `apps/web` static export to Cloudflare Pages and apply production Supabase migrations
- [ ] Verify production smoke test (auth, DB persistence, AI gateway primary + fallback behavior)
- [ ] Update `CONTEXT.md` and mark `TASK_STATE.md` MVP complete

---

## 10 — App Localization to Portuguese (pt-BR)

> Keep **code, identifiers, comments, and git commits in English**; translate only **user-facing UI copy** to Brazilian Portuguese (`pt-BR`).

- [x] Translate `apps/web/src/app/layout.tsx` (`lang="pt-BR"`, metadata title & description)
- [x] Translate navigation tabs, page titles, subtitles, buttons, and toast messages in `FloatingHeader.tsx`, `AppShell.tsx`, and `mock-data.ts`
- [x] Translate `LoginScreen.tsx`, `FloatingToast.tsx`, and `ChartsGrid.tsx` labels, hints, and tooltips
- [x] Translate `CompaniesView.tsx`, `DiagnosticsView.tsx`, and `diagnostic-schema.ts` user-facing labels/questions (preserving internal keys)
- [x] Translate `DreView.tsx` and `dre-schema.ts` category labels & validation messages
- [x] Translate `AssistantView.tsx` UI, privacy notice, and default system prompt response language instruction (`Always respond in Brazilian Portuguese (pt-BR).`)
- [x] Verify static export build and typecheck across `apps/web`
