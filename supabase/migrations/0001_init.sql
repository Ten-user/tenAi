-- supabase/migrations/0001_init.sql
-- Initial schema for API Alchemist

create extension if not exists "uuid-ossp";

-- Profiles -------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Workflows --------------------------------------------------------------
create table if not exists public.workflows (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  slug text not null unique,
  name text not null,
  description text not null default '',
  definition jsonb not null, -- full Workflow object (inputs, steps, outputs, aiSummary)
  is_public boolean not null default false,
  is_paid boolean not null default false,
  price_per_run_cents integer not null default 0,
  run_count bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.workflows enable row level security;

create policy "Public workflows are viewable by everyone"
  on public.workflows for select
  using (is_public = true or owner_id = auth.uid());

create policy "Owners can insert their own workflows"
  on public.workflows for insert
  with check (owner_id = auth.uid());

create policy "Owners can update their own workflows"
  on public.workflows for update
  using (owner_id = auth.uid());

create policy "Owners can delete their own workflows"
  on public.workflows for delete
  using (owner_id = auth.uid());

-- Workflow runs (usage / billing log) ------------------------------------
create table if not exists public.workflow_runs (
  id uuid primary key default uuid_generate_v4(),
  workflow_id uuid not null references public.workflows (id) on delete cascade,
  caller_id uuid references auth.users (id) on delete set null,
  input jsonb not null default '{}'::jsonb,
  output jsonb not null default '{}'::jsonb,
  errors jsonb,
  duration_ms integer,
  charged_cents integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.workflow_runs enable row level security;

create policy "Workflow owners can view their runs"
  on public.workflow_runs for select
  using (
    exists (
      select 1 from public.workflows w
      where w.id = workflow_id and w.owner_id = auth.uid()
    )
  );

create policy "Anyone can insert a run record"
  on public.workflow_runs for insert
  with check (true);

-- Helper: bump run_count whenever a run is logged --------------------------
create or replace function public.increment_workflow_run_count()
returns trigger as $$
begin
  update public.workflows
  set run_count = run_count + 1
  where id = new.workflow_id;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_increment_run_count on public.workflow_runs;
create trigger trg_increment_run_count
  after insert on public.workflow_runs
  for each row execute function public.increment_workflow_run_count();
