-- Run this in Supabase SQL Editor.
-- Everyone can add sessions; edit/delete are gated in the app UI (admin password).
-- The DB allows writes so admin actions work without Supabase Auth setup.

drop policy if exists "sessions_insert_all" on public.sessions;
drop policy if exists "sessions_update_all" on public.sessions;
drop policy if exists "sessions_delete_all" on public.sessions;
drop policy if exists "sessions_insert_authenticated" on public.sessions;
drop policy if exists "sessions_update_authenticated" on public.sessions;
drop policy if exists "sessions_delete_authenticated" on public.sessions;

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
