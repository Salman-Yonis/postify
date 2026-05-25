-- Run this in Supabase Dashboard → SQL Editor

create extension if not exists "pgcrypto";

create table if not exists admins (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password text not null,
  created_at timestamptz not null default now()
);

create table if not exists blogs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  excerpt text not null default '',
  content text not null,
  image_url text not null default '',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Backend uses service_role + custom JWT — disable RLS on these tables
alter table admins disable row level security;
alter table blogs disable row level security;

create index if not exists blogs_published_created_idx
  on blogs (published, created_at desc);

create or replace function set_blogs_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists blogs_updated_at on blogs;
create trigger blogs_updated_at
  before update on blogs
  for each row execute function set_blogs_updated_at();
