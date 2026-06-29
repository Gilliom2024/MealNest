create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  stripe_customer_id text unique,
  free_access boolean not null default false,
  theme text default 'pop',
  theme_palette jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.free_access_grants (
  email text primary key,
  created_at timestamptz default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  stripe_customer_id text not null,
  stripe_subscription_id text unique,
  stripe_price_id text,
  status text not null default 'incomplete',
  trial_ends_at timestamptz,
  current_period_end timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  ingredients text not null default '',
  instructions text not null default '',
  servings integer,
  prep_time_minutes integer,
  cook_time_minutes integer,
  tags text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recipe_id uuid references public.recipes(id) on delete set null,
  planned_for date not null,
  meal_name text not null,
  note text,
  meal_slot text not null default 'Dinner' check (meal_slot in ('Breakfast', 'Lunch', 'Dinner', 'Snack')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles add column if not exists theme_palette jsonb;
alter table public.profiles add column if not exists free_access boolean not null default false;
alter table public.meal_plans add column if not exists meal_slot text not null default 'Dinner';

create table if not exists public.grocery_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  quantity text,
  checked boolean default false,
  source_start date,
  source_end date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.free_access_grants enable row level security;
alter table public.subscriptions enable row level security;
alter table public.recipes enable row level security;
alter table public.meal_plans enable row level security;
alter table public.grocery_items enable row level security;

create policy "profiles are owned by users" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "subscriptions are owned by users" on public.subscriptions for select using (auth.uid() = user_id);
create policy "recipes are owned by users" on public.recipes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "meal plans are owned by users" on public.meal_plans for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "grocery items are owned by users" on public.grocery_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, free_access)
  values (
    new.id,
    new.email,
    exists (select 1 from public.free_access_grants where lower(email) = lower(new.email))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();




