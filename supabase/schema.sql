-- Run this in Supabase SQL Editor before enabling cloud profiles and push alerts.
create table if not exists public.finance_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.finance_data enable row level security;
create policy "Users can read their own finance data" on public.finance_data
  for select using (auth.uid() = user_id);
create policy "Users can insert their own finance data" on public.finance_data
  for insert with check (auth.uid() = user_id);
create policy "Users can update their own finance data" on public.finance_data
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.push_subscriptions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription jsonb not null,
  created_at timestamptz not null default now(),
  unique(user_id)
);
alter table public.push_subscriptions enable row level security;
create policy "Users manage their own push subscription" on public.push_subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
