# CONTEXT.md — Living Project Snapshot

**Project:** Financial Consulting Assistant (MVP — internal tool)  
**Last Updated:** 2026-12-30  
**Current Stage:** Stage 10 complete (pt-BR localization) — remaining: Stage 09 (Testing, Validation & Deploy)  
**Source of Truth:** [PRD.md](PRD.md) | [TASK_STATE.md](TASK_STATE.md)  

---

## 1. Product Summary

Internal web application for a single financial consultant to organize SME client profiles (B2B, retail, services), collect/import diagnostic questionnaires, import and map DREs (Income Statements), calculate deterministic financial indicators, and use an AI assistant to generate investigation hypotheses and track findings over time.

The tool **does not replace accounting, auditing, or professional judgment**. Financial math is 100% deterministic; AI is strictly for interpretation and hypothesis support.

---

## 2. Tech Stack & Monorepo Architecture

- **Package Manager:** `npm` (npm workspaces)
- **Language:** TypeScript end-to-end (no Python in MVP)
- **Monorepo Layout (Planned):**
  - `apps/web` — Next.js (App Router, TypeScript), configured for static export (`output: 'export'`) hosted on **Cloudflare Pages**
  - `apps/ai-gateway` — **Cloudflare Worker** (TypeScript) acting as a lightweight, authenticated AI proxy
  - `packages/financial-engine` — Pure TypeScript package for deterministic DRE & indicator calculations (no UI/DB/AI dependencies)
  - `supabase/` — SQL migrations, RLS policies, and local config
- **Backend / Data / Auth:** Supabase (Auth, Postgres with RLS, private Storage buckets)
- **Testing:** Vitest (`packages/financial-engine` & unit tests) + Playwright (E2E flows)

---

## 3. AI & Gateway Strategy

- **Provider:** Google Gemini API (`GEMINI_API_KEY` stored as a Cloudflare Worker secret).
- **Routing & Fallback:** Lightweight purpose-built gateway (not full LiteLLM). Uses a primary Gemini model with ordered fallbacks across currently available Gemini free-tier models.
- **Fallback Policy:** Trigger fallback **only** on transient errors (429 rate limit, 5xx, timeout, network error). Never fallback on 400 validation, 401/403 auth, or safety/policy blocks.
- **Compliance & Privacy:** Respect free-tier terms and quotas (no account rotation). Minimize and anonymize context sent to Gemini; notify consultant before external AI calls; never log full financial payloads in gateway logs.

---

## 4. Key Architectural Decisions

1. **Static Next.js Export:** `apps/web` runs as a static export on Cloudflare Pages while no server-side Next.js runtime features are needed.
2. **Client-side Supabase + RLS:** Frontend uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` protected by strict RLS (`auth.uid() = user_id`). Service-role keys are never exposed to the browser.
3. **Human-in-the-Loop:** Imported diagnostics, DRE account mappings, and AI hypotheses always require consultant review before saving or acting.
4. **Pure Financial Engine:** All formulas, partial-data handling, and source-value provenance live in `packages/financial-engine`.
5. **Language Convention:** Code, identifiers, comments, docs, and git commits stay in **English**. User-facing app copy will be localized to **Brazilian Portuguese (`pt-BR`)** in Stage 10.

---

## 5. UI / Design System Reference

Official visual direction for `apps/web`: **high-contrast minimalist editorial** (bento-box layout with pill-shaped controls), using **purple** as the primary accent color.

- **Palette & Surfaces:**
  - Page background: soft off-white / stone gray (`#ECECE7` or equivalent light neutral).
  - Cards & elevated surfaces: pure white (`#FFFFFF`) with generous rounding (`20px–24px`).
  - Primary accent: deep sophisticated purple (e.g., `#5B21B6` or `#4C1D95`) used for focus elements: circular brand logo, active tab indicator/border, primary action button (`+ New`), featured KPI card background, most recent chart bar, and action accents.
  - Typography: soft charcoal/near-black primary text (`#111111`), medium gray secondary text for strong readability and contrast.
- **Floating Top Header:**
  - Sticky/floating at the top with outer top and horizontal margins (never flush against viewport edges), semi-transparent background with subtle `backdrop-blur` on scroll.
  - 3 aligned blocks:
    - **Left:** circular primary-purple logo + project name/subtitle.
    - **Center:** white pill container (`rounded-full`) with soft diffuse shadow (`shadow-[0_8px_30px_rgba(0,0,0,0.06)]`) holding navigation tabs with icons (and numeric badges where appropriate).
    - **Right:** compact pill search field (e.g., `⌘K` shortcut), circular icon buttons (e.g., notifications with badge), user avatar, and primary purple button (`+ New`).
  - **Active Tab Animation:** shared sliding pill/outline indicator on the active tab (purple border or soft purple highlight) that smoothly glides between tabs using Framer Motion `layoutId` or CSS transitions on `transform` and `width` (e.g., `300ms cubic-bezier(0.22, 1, 0.36, 1)`).
- **Page Layout & Base Components:**
  - Large page title, subtle subtitle, and secondary action button aligned right.
  - Segmented pill controls (internal metric/filter tabs on the left, period selector on the right) with working visual state switching.
  - 4-column KPI card grid: **1st card inverted** (primary purple background, white text); remaining 3 cards in white.
  - Asymmetric 2-column chart grid (~2/3 left for smooth area/line chart, ~1/3 right for rounded vertical bar chart highlighting the latest bar in purple), initially powered by mock data with hover tooltips.
  - Floating dark or deep-purple pill toast at bottom-center for action feedback (icon, short message, and undo button).

---

## 6. Environment Variables (Planned)

### `apps/web` (`.env.local` — never commit secrets)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_AI_GATEWAY_URL`

### `apps/ai-gateway` (Cloudflare Worker Secrets / Vars)
- `GEMINI_API_KEY` (Secret)
- `SUPABASE_URL` / `SUPABASE_JWT_SECRET` or JWKS endpoint (for verifying caller auth)
- `GEMINI_PRIMARY_MODEL` (Var)
- `GEMINI_FALLBACK_MODELS` (Var, comma-separated)

---

## 7. Current State & Open Notes

- `PRD.md` is finalized for MVP scope.
- Stage 01 complete: monorepo initialized with `npm` workspaces (`apps/web`, `apps/ai-gateway`, `packages/financial-engine`).
- Stage 02 complete: base UI shell implemented in `apps/web` (`FloatingHeader` with Framer Motion `layoutId` sliding active tab, `SegmentedControl`, `KpiGrid`, `ChartsGrid`, `FloatingToast`, and `AppShell` with mock views for Overview, Companies, Diagnostics, DRE, and Assistant).
- Stage 03 code complete: `supabase/config.toml` and `supabase/migrations/20261224000000_initial_schema.sql` define all MVP tables with `auth.uid() = user_id` RLS and private `client-files` storage bucket; `apps/web` integrates `@supabase/supabase-js` via `AuthProvider`, `LoginScreen`, and preview-mode fallback when `.env.local` is unset.
- Stage 04 complete: Company CRUD (`CompaniesView` + hybrid `companies-store.ts`), JSON export/delete, versioned diagnostic questionnaire (`v1.0`), CSV/XLSX/printable-PDF exports, and CSV/XLSX response import with pre-save review UI (`DiagnosticsView`).
- Stage 05 complete: Canonical DRE categories & validation (`dre-schema.ts`), CSV/XLSX parser with Brazilian/US number normalization and auto-mapping suggestions (`dre-io.ts`), and interactive mapping/review UI (`DreView`).
- Stage 06 complete: Deterministic `calculateFinancialIndicators` in `packages/financial-engine` with partial-data handling, source provenance, and Vitest suite (5/5 passing), integrated into `DreView` with drill-down cards.
- Stage 07 complete: `apps/ai-gateway` Cloudflare Worker implemented with Supabase JWT verification, Gemini API primary + fallback chain (transient failures only: 429/5xx/timeout/network), 20s timeout, 32 KB payload cap, and sanitized operational logs.
- Stage 08 complete: `assistant-context.ts` (minimal PII-stripped hypothesis-framed system prompt) and `AssistantView.tsx` (per-company chat, external-AI privacy notice, gateway integration + preview fallback, and Investigation Notes panel).
- Stage 10 complete: User-facing UI copy in `apps/web` localized to Brazilian Portuguese (`pt-BR`), including `lang="pt-BR"` and Gemini response-language instruction, while keeping all code/identifiers/commits in English.
- Remaining: Stage 09 (E2E tests, live Supabase link, validation with brother, and Cloudflare deploy).
