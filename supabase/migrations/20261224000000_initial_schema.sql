-- LongScale MVP — Initial Database Schema, RLS Policies, and Private Storage
-- Every user-owned table enforces strict Row Level Security: auth.uid() = user_id.

create extension if not exists "pgcrypto";

-- Helper trigger function for updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. Companies
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  segment text not null default 'Other',
  business_model text not null default '',
  reported_revenue numeric(18, 2),
  revenue_period text,
  team_size integer,
  operation_notes text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_companies_user_id on public.companies(user_id);

drop trigger if exists trg_companies_updated_at on public.companies;
create trigger trg_companies_updated_at
  before update on public.companies
  for each row execute function public.set_updated_at();

-- 2. Diagnostic Imports & Responses
create table if not exists public.diagnostic_imports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  form_version text not null default 'v1.0',
  source_file_path text,
  source_format text check (source_format in ('csv', 'xlsx', 'manual')),
  status text not null default 'draft' check (status in ('draft', 'reviewed', 'saved')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_diagnostic_imports_company on public.diagnostic_imports(company_id);

drop trigger if exists trg_diagnostic_imports_updated_at on public.diagnostic_imports;
create trigger trg_diagnostic_imports_updated_at
  before update on public.diagnostic_imports
  for each row execute function public.set_updated_at();

create table if not exists public.diagnostic_responses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  import_id uuid not null references public.diagnostic_imports(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  question_key text not null,
  question_label text not null,
  raw_answer text,
  reviewed_answer text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_diagnostic_responses_import on public.diagnostic_responses(import_id);

-- 3. DRE Imports, Account Mappings & Lines
create table if not exists public.account_mappings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company_id uuid references public.companies(id) on delete cascade,
  raw_account_name text not null,
  canonical_category text not null,
  sign_multiplier smallint not null default 1 check (sign_multiplier in (-1, 1)),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, company_id, raw_account_name)
);

create table if not exists public.dre_imports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  period_label text not null,
  source_file_path text,
  source_format text check (source_format in ('csv', 'xlsx')),
  status text not null default 'draft' check (status in ('draft', 'reviewed', 'saved')),
  validation_issues jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_dre_imports_company on public.dre_imports(company_id);

drop trigger if exists trg_dre_imports_updated_at on public.dre_imports;
create trigger trg_dre_imports_updated_at
  before update on public.dre_imports
  for each row execute function public.set_updated_at();

create table if not exists public.dre_lines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  dre_import_id uuid not null references public.dre_imports(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  raw_account_name text not null,
  canonical_category text,
  amount numeric(18, 2) not null,
  line_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_dre_lines_import on public.dre_lines(dre_import_id);

-- 4. Financial Indicator Snapshots (deterministic output cache)
create table if not exists public.financial_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  dre_import_id uuid references public.dre_imports(id) on delete set null,
  period_label text not null,
  engine_version text not null,
  indicators jsonb not null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_financial_snapshots_company on public.financial_snapshots(company_id);

-- 5. Conversations, Messages & Investigation Notes
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null default 'New investigation',
  focus_indicator text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_conversations_company on public.conversations(company_id);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  model_used text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_messages_conversation on public.messages(conversation_id);

create table if not exists public.investigation_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  conversation_id uuid references public.conversations(id) on delete set null,
  note_type text not null default 'finding' check (note_type in ('hypothesis', 'question', 'finding')),
  content text not null,
  is_confirmed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_investigation_notes_company on public.investigation_notes(company_id);

-- =====================================================================
-- Row Level Security (RLS) — Enabled on ALL exposed tables
-- =====================================================================

alter table public.companies enable row level security;
alter table public.diagnostic_imports enable row level security;
alter table public.diagnostic_responses enable row level security;
alter table public.account_mappings enable row level security;
alter table public.dre_imports enable row level security;
alter table public.dre_lines enable row level security;
alter table public.financial_snapshots enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.investigation_notes enable row level security;

-- Owner-only policies for every table
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'companies',
    'diagnostic_imports',
    'diagnostic_responses',
    'account_mappings',
    'dre_imports',
    'dre_lines',
    'financial_snapshots',
    'conversations',
    'messages',
    'investigation_notes'
  ] loop
    execute format('drop policy if exists "%s_owner_select" on public.%I', tbl, tbl);
    execute format('create policy "%s_owner_select" on public.%I for select using (auth.uid() = user_id)', tbl, tbl);

    execute format('drop policy if exists "%s_owner_insert" on public.%I', tbl, tbl);
    execute format('create policy "%s_owner_insert" on public.%I for insert with check (auth.uid() = user_id)', tbl, tbl);

    execute format('drop policy if exists "%s_owner_update" on public.%I', tbl, tbl);
    execute format('create policy "%s_owner_update" on public.%I for update using (auth.uid() = user_id) with check (auth.uid() = user_id)', tbl, tbl);

    execute format('drop policy if exists "%s_owner_delete" on public.%I', tbl, tbl);
    execute format('create policy "%s_owner_delete" on public.%I for delete using (auth.uid() = user_id)', tbl, tbl);
  end loop;
end $$;

-- =====================================================================
-- Private Storage Bucket for Uploaded Client Files (CSV / XLSX)
-- Path convention: <user_id>/<company_id>/<filename>
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit)
values ('client-files', 'client-files', false, 10485760)
on conflict (id) do nothing;

drop policy if exists "client_files_owner_select" on storage.objects;
create policy "client_files_owner_select"
  on storage.objects for select
  using (
    bucket_id = 'client-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "client_files_owner_insert" on storage.objects;
create policy "client_files_owner_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'client-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "client_files_owner_delete" on storage.objects;
create policy "client_files_owner_delete"
  on storage.objects for delete
  using (
    bucket_id = 'client-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
