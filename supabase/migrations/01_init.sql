-- LearnFlow Database Schema (Idempotent — safe to re-run in Supabase SQL Editor)

-- 1. Users Table
create table if not exists public.users (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  name text,
  learning_level text check (learning_level in ('beginner', 'intermediate', 'advanced')) default 'beginner',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.users enable row level security;
drop policy if exists "Users can view own profile." on public.users;
create policy "Users can view own profile." on public.users for select using (auth.uid() = id);
drop policy if exists "Users can insert own profile." on public.users;
create policy "Users can insert own profile." on public.users for insert with check (auth.uid() = id);
drop policy if exists "Users can update own profile." on public.users;
create policy "Users can update own profile." on public.users for update using (auth.uid() = id);

-- 2. Lessons Table (Stores AI-generated video script, blueprint SVGs, study guide & quiz in script_json)
create table if not exists public.lessons (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users on delete cascade not null,
  topic text not null,
  level text not null,
  script_json jsonb not null,
  chapters_json jsonb not null default '[]'::jsonb,
  pdf_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists lessons_user_created_idx on public.lessons (user_id, created_at desc);

alter table public.lessons enable row level security;
drop policy if exists "Users can view own lessons." on public.lessons;
create policy "Users can view own lessons." on public.lessons for select using (auth.uid() = user_id);
drop policy if exists "Users can insert own lessons." on public.lessons;
create policy "Users can insert own lessons." on public.lessons for insert with check (auth.uid() = user_id);
drop policy if exists "Users can delete own lessons." on public.lessons;
create policy "Users can delete own lessons." on public.lessons for delete using (auth.uid() = user_id);

-- 3. Progress Table
create table if not exists public.progress (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users on delete cascade not null,
  lesson_id uuid references public.lessons on delete cascade not null,
  is_completed boolean default false,
  last_watched_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, lesson_id)
);

alter table public.progress enable row level security;
drop policy if exists "Users can view own progress." on public.progress;
create policy "Users can view own progress." on public.progress for select using (auth.uid() = user_id);
drop policy if exists "Users can insert own progress." on public.progress;
create policy "Users can insert own progress." on public.progress for insert with check (auth.uid() = user_id);
drop policy if exists "Users can update own progress." on public.progress;
create policy "Users can update own progress." on public.progress for update using (auth.uid() = user_id);

-- 4. Auth Trigger: auto-create public.users row on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
