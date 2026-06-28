-- Run this once in the Supabase SQL Editor for an existing MealNest project.
alter table public.profiles
  add column if not exists theme_palette jsonb;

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

