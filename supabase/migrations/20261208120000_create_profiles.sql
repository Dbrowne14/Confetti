-- Confetti: per-user profile (display name and time zone).
--
-- One row per auth user, created by a trigger at signup on any platform
-- (web or the future Expo app), so clients never need to create it.
-- Both clients read and update it directly through the Data API under RLS.
-- Deleting the auth user deletes the row (on delete cascade).
--
-- Additive only: creates a table, two functions and two triggers, and backfills
-- rows for existing users. Nothing existing is altered or dropped.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text
    check (display_name is null or char_length(display_name) between 1 and 80),
  -- IANA name, e.g. 'Europe/London'. Validated against Postgres' tz database
  -- by the trigger below, so every client gets the same rule.
  time_zone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is
  'One row per auth user: display name and time zone used by reminders.';

alter table public.profiles enable row level security;

-- Owner-only access. No delete policy: rows go when the auth user is deleted.
create policy "Users can view their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can create their own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke all on public.profiles from anon;
grant select, insert, update on public.profiles to authenticated;

-- Validate the time zone and keep updated_at current.
create function public.profiles_before_write()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not exists (
    select 1 from pg_catalog.pg_timezone_names where name = new.time_zone
  ) then
    raise exception 'Invalid time zone: %', new.time_zone
      using errcode = '22023';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_before_write
  before insert or update on public.profiles
  for each row execute function public.profiles_before_write();

-- Create the profile when an auth user is created. Signup metadata only seeds
-- display values; nothing here is used for authorisation. An invalid or missing
-- time zone falls back to UTC so a bad client value can never block signup.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_name text := nullif(btrim(new.raw_user_meta_data ->> 'display_name'), '');
  requested_tz text := new.raw_user_meta_data ->> 'time_zone';
begin
  insert into public.profiles (id, display_name, time_zone)
  values (
    new.id,
    left(requested_name, 80),
    case
      when exists (
        select 1 from pg_catalog.pg_timezone_names where name = requested_tz
      ) then requested_tz
      else 'UTC'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Trigger functions can't be called through the Data API, but remove the
-- default PUBLIC execute grant anyway.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.profiles_before_write() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill existing users (e.g. the original test account).
insert into public.profiles (id, display_name)
select
  u.id,
  left(nullif(btrim(u.raw_user_meta_data ->> 'display_name'), ''), 80)
from auth.users u
on conflict (id) do nothing;
