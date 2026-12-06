-- Supabase SQL Editor: выполните этот скрипт один раз.
-- Перед использованием включите Anonymous Sign-Ins в Authentication -> Providers.
create table if not exists public.calendar_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  calendar_id text not null,
  progress jsonb not null default '{"days":{},"giftChoice":null}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, calendar_id)
);
alter table public.calendar_progress enable row level security;
drop policy if exists "read own progress" on public.calendar_progress;
create policy "read own progress" on public.calendar_progress for select to authenticated using (auth.uid() = user_id);
drop policy if exists "insert own progress" on public.calendar_progress;
create policy "insert own progress" on public.calendar_progress for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "update own progress" on public.calendar_progress;
create policy "update own progress" on public.calendar_progress for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.calendar_progress to authenticated;
