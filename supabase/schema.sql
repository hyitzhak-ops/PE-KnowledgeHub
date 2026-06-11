-- =========================================================================
-- PE KnowledgeHub — Supabase schema
-- Run this in the Supabase SQL Editor (Project → SQL → New query).
-- =========================================================================

create extension if not exists "pgcrypto";

-- 1. Table -----------------------------------------------------------------
create table if not exists public.sessions (
    id              uuid primary key default gen_random_uuid(),
    created_at      timestamptz not null default now(),
    presenter_name  text        not null,
    session_date    date        not null,
    session_type    text        not null
        check (session_type in ('Demo', 'Knowledge Transfer', 'Consultation', 'Brainstorming')),
    topic           text        not null,
    recording_url   text
);

-- Helpful indexes for the feed query (date desc, then created_at desc)
create index if not exists sessions_session_date_idx
    on public.sessions (session_date desc);
create index if not exists sessions_created_at_idx
    on public.sessions (created_at desc);

-- 2. Row-Level Security ----------------------------------------------------
-- Anyone can read and add sessions; edit/delete are restricted in the app UI (admin password).
alter table public.sessions enable row level security;

drop policy if exists "sessions_select_all"        on public.sessions;
drop policy if exists "sessions_insert_all"        on public.sessions;
drop policy if exists "sessions_update_all"        on public.sessions;
drop policy if exists "sessions_delete_all"        on public.sessions;
drop policy if exists "sessions_insert_authenticated" on public.sessions;
drop policy if exists "sessions_update_authenticated" on public.sessions;
drop policy if exists "sessions_delete_authenticated" on public.sessions;

create policy "sessions_select_all"
    on public.sessions for select
    using (true);

create policy "sessions_insert_all"
    on public.sessions for insert
    with check (true);

create policy "sessions_update_all"
    on public.sessions for update
    using (true)
    with check (true);

create policy "sessions_delete_all"
    on public.sessions for delete
    using (true);

-- 3. Realtime --------------------------------------------------------------
-- Make sure the table is broadcast through the supabase_realtime publication.
do $$
begin
    if not exists (
        select 1
        from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'sessions'
    ) then
        execute 'alter publication supabase_realtime add table public.sessions';
    end if;
end
$$;
