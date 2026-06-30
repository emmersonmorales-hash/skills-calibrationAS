-- Geo Ranking System — All Locations
-- Canonical migration: schema + Row-Level Security.
-- Idempotent. Mirrors server/db/schema.ts (the Drizzle source of truth);
-- RLS cannot be expressed in the Drizzle schema, so it lives here.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table if not exists public.workspaces (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  created_at  timestamptz not null default now()
);

create table if not exists public.memberships (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  workspace_id  uuid not null references public.workspaces (id) on delete cascade,
  role          text not null default 'member',
  unique (user_id, workspace_id)
);

create table if not exists public.locations (
  id            uuid primary key default gen_random_uuid(),
  workspace_id  uuid not null references public.workspaces (id) on delete cascade,
  name          text not null,
  address       text,
  category      text,
  phone         text,
  status        text not null default 'new',
  lvi           integer,
  created_by    uuid references auth.users (id) on delete set null,
  created_at    timestamptz not null default now()
);

create index if not exists memberships_user_id_idx on public.memberships (user_id);
create index if not exists locations_workspace_id_idx on public.locations (workspace_id);

-- ---------------------------------------------------------------------------
-- Row-Level Security
-- Load-bearing rule: a user may read/insert a location only for a workspace
-- they are a member of. A second user in another workspace sees nothing here.
-- ---------------------------------------------------------------------------
alter table public.workspaces  enable row level security;
alter table public.memberships enable row level security;
alter table public.locations   enable row level security;

-- Helper: the set of workspace ids the current user belongs to.
create or replace function public.current_user_workspace_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select workspace_id from public.memberships where user_id = auth.uid();
$$;

-- memberships: a user can see only their own membership rows.
drop policy if exists memberships_select_own on public.memberships;
create policy memberships_select_own on public.memberships
  for select using (user_id = auth.uid());

-- workspaces: visible only if the user is a member.
drop policy if exists workspaces_select_member on public.workspaces;
create policy workspaces_select_member on public.workspaces
  for select using (id in (select public.current_user_workspace_ids()));

-- locations: SELECT only within member workspaces.
drop policy if exists locations_select_member on public.locations;
create policy locations_select_member on public.locations
  for select using (workspace_id in (select public.current_user_workspace_ids()));

-- locations: INSERT only into member workspaces.
drop policy if exists locations_insert_member on public.locations;
create policy locations_insert_member on public.locations
  for insert with check (workspace_id in (select public.current_user_workspace_ids()));
