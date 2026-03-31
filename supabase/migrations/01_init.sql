-- 1. Create Users Table
create table public.users (
  id uuid references auth.users not null primary key,
  email text,
  name text,
  learning_level text check (learning_level in ('beginner', 'intermediate', 'advanced')) default 'beginner',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Users
alter table public.users enable row level security;
create policy "Users can view own profile." on public.users for select using (auth.uid() = id);
create policy "Users can insert own profile." on public.users for insert with check (auth.uid() = id);
create policy "Users can update own profile." on public.users for update using (auth.uid() = id);

-- 2. Create Lessons Table (Stores the AI Generated content)
create table public.lessons (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users not null,
  topic text not null,
  level text not null,
  script_json jsonb not null, -- The structured Remotion script
  chapters_json jsonb not null, -- Chapter markers and descriptions
  pdf_url text, -- Link to stored PDF in Supabase Storage (optional for now)
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Lessons
alter table public.lessons enable row level security;
create policy "Users can view own lessons." on public.lessons for select using (auth.uid() = user_id);
create policy "Users can insert own lessons." on public.lessons for insert with check (auth.uid() = user_id);
create policy "Users can delete own lessons." on public.lessons for delete using (auth.uid() = user_id);

-- 3. Create Progress Table
create table public.progress (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users not null,
  lesson_id uuid references public.lessons not null,
  is_completed boolean default false,
  last_watched_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, lesson_id)
);

-- Enable RLS for Progress
alter table public.progress enable row level security;
create policy "Users can view own progress." on public.progress for select using (auth.uid() = user_id);
create policy "Users can insert own progress." on public.progress for insert with check (auth.uid() = user_id);
create policy "Users can update own progress." on public.progress for update using (auth.uid() = user_id);

-- 4. Set up an Auth Trigger
-- This trigger automatically creates a row in public.users when a user signs up via Supabase Auth
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.users (id, email, name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
