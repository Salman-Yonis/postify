-- Run once if seed fails with "row-level security policy"
-- Supabase Dashboard → SQL Editor → New query → Run

alter table admins disable row level security;
alter table blogs disable row level security;
