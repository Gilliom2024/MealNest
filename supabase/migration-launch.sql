-- Run this once in the Supabase SQL Editor for an existing MealNest project.
alter table public.profiles
  add column if not exists theme_palette jsonb;

alter table public.profiles
  add column if not exists free_access boolean not null default false;

create table if not exists public.free_access_grants (
  email text primary key,
  created_at timestamptz default now()
);

alter table public.free_access_grants enable row level security;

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

alter table public.meal_plans
  add column if not exists meal_slot text not null default 'Dinner';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'meal_plans_meal_slot_check'
  ) then
    alter table public.meal_plans
      add constraint meal_plans_meal_slot_check
      check (meal_slot in ('Breakfast', 'Lunch', 'Dinner', 'Snack'));
  end if;
end
$$;

