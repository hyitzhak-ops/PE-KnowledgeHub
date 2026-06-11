-- Run this in Supabase SQL Editor if you already created the table
-- without delete permissions.

drop policy if exists "sessions_delete_all" on public.sessions;

create policy "sessions_delete_all"
    on public.sessions for delete
    using (true);
