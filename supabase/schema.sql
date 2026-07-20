-- Muslim Clip — schéma Supabase (à exécuter dans SQL Editor)
-- Active Storage + Auth Email dans le dashboard avant.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  username text unique not null,
  bio text default '',
  country text default '',
  avatar_url text,
  created_at timestamptz default now()
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text default '',
  hashtags text[] default '{}',
  video_url text not null,
  thumbnail_url text,
  licence text not null check (licence in ('view_only','download','attribution','forbidden')),
  allow_comments boolean default true,
  allow_download boolean default false,
  views int default 0,
  created_at timestamptz default now()
);

create table if not exists public.likes (
  video_id uuid references public.videos(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (video_id, user_id)
);

create table if not exists public.saves (
  video_id uuid references public.videos(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (video_id, user_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  video_id uuid references public.videos(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  text text not null,
  created_at timestamptz default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  video_id uuid references public.videos(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  reason text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.videos enable row level security;
alter table public.likes enable row level security;
alter table public.saves enable row level security;
alter table public.comments enable row level security;
alter table public.reports enable row level security;

create policy "profiles read" on public.profiles for select using (true);
create policy "profiles update own" on public.profiles for update using (auth.uid() = id);
create policy "profiles insert own" on public.profiles for insert with check (auth.uid() = id);

create policy "videos read" on public.videos for select using (true);
create policy "videos insert own" on public.videos for insert with check (auth.uid() = user_id);
create policy "videos update own" on public.videos for update using (auth.uid() = user_id);

create policy "likes read" on public.likes for select using (true);
create policy "likes write own" on public.likes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "saves read" on public.saves for select using (true);
create policy "saves write own" on public.saves for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "comments read" on public.comments for select using (true);
create policy "comments insert" on public.comments for insert with check (auth.uid() = user_id);

create policy "reports insert" on public.reports for insert with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('videos', 'videos', true)
on conflict (id) do nothing;

create policy "videos storage read" on storage.objects for select using (bucket_id = 'videos');
create policy "videos storage upload" on storage.objects for insert with check (bucket_id = 'videos' and auth.role() = 'authenticated');
