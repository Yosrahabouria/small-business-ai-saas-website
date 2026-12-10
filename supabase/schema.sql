-- Small Business AI · Supabase schema
-- Run this in the Supabase SQL editor (or `supabase db push`).

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------
-- Profiles: one row per auth user, created automatically on sign-up
-- ------------------------------------------------------------------
create table if not exists public.profiles (
  id                     uuid primary key references auth.users (id) on delete cascade,
  name                   text,
  email                  text,
  plan                   text not null default 'starter' check (plan in ('starter', 'professional', 'business')),
  billing_cycle          text not null default 'monthly'  check (billing_cycle in ('monthly', 'yearly')),
  stripe_customer_id     text,
  stripe_subscription_id text,
  current_period_end     timestamptz,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

create table if not exists public.usage_counters (
  user_id uuid not null references public.profiles (id) on delete cascade,
  period  text not null,                 -- 'YYYY-MM'
  count   int  not null default 0,
  primary key (user_id, period)
);

create table if not exists public.generations (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  tool       text not null,
  title      text,
  inputs     jsonb not null default '{}'::jsonb,
  output     text not null,
  source     text not null default 'ai' check (source in ('ai', 'offline-template')),
  created_at timestamptz not null default now()
);

create index if not exists generations_user_created_idx on public.generations (user_id, created_at desc);

-- ------------------------------------------------------------------
-- Row Level Security: users can only touch their own rows
-- ------------------------------------------------------------------
alter table public.profiles       enable row level security;
alter table public.usage_counters enable row level security;
alter table public.generations   enable row level security;

create policy "profiles: owner read"      on public.profiles       for select using (auth.uid() = id);
create policy "profiles: owner update"    on public.profiles       for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "usage: owner read"         on public.usage_counters for select using (auth.uid() = user_id);
create policy "generations: owner read"   on public.generations    for select using (auth.uid() = user_id);
create policy "generations: owner insert" on public.generations    for insert with check (auth.uid() = user_id);
create policy "generations: owner delete" on public.generations    for delete using (auth.uid() = user_id);

-- ------------------------------------------------------------------
-- Automations
-- ------------------------------------------------------------------
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, new.raw_user_meta_data->>'name', new.email)
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger profiles_touch_updated before update on public.profiles for each row execute function public.touch_updated_at();
