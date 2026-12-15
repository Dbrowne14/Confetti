-- Confetti Phase 7.9, part 2: the user's own birthday ("The burst").
--
-- Additive only, in one transaction, safe to re-run:
--   - four nullable columns on profiles (month, day, optional year, and
--     "Show my age"), with a CHECK and a trigger for the rules;
--   - a server-only table recording birthday greetings sent, so the
--     reminder worker never sends one twice.
-- Nothing existing is dropped or changed. The deployed apps don't select the
-- new columns, so they keep working before and after.
--
-- Privacy: the birthday lives on the profile, which has owner-only RLS
-- (select, insert, update; no delete). No new policy is added.
--
-- ---- Verify (after applying) -------------------------------------------------
-- 1. The columns:
--      select column_name, data_type, is_nullable, column_default
--      from information_schema.columns
--      where table_schema = 'public' and table_name = 'profiles'
--        and column_name in ('birthday_month','birthday_day','birthday_year','show_age');
--    -> 4 rows; show_age defaults to true and is not nullable.
-- 2. Nobody has a birthday yet, and every profile has show_age on:
--      select count(*) filter (where birthday_month is not null) as with_birthday,
--             count(*) filter (where not show_age) as age_hidden
--      from public.profiles;
--    -> 0, 0
-- 3. The greeting table is server-only (RLS on, no policies, no grants):
--      select relrowsecurity from pg_class where oid = 'public.own_birthday_deliveries'::regclass;
--      select count(*) from pg_policies where tablename = 'own_birthday_deliveries';
--      select privilege_type from information_schema.role_table_grants
--      where table_name = 'own_birthday_deliveries' and grantee in ('anon','authenticated');
--    -> true; 0; no rows
-- 4. Then run supabase/tests/own_birthday.sql: the first row says PASSED.
--
-- Undo: supabase/rollback/20261217120000_own_birthday_rollback.sql

begin;

-- ---- 1. Columns -----------------------------------------------------------------

alter table public.profiles
  add column if not exists birthday_month smallint,
  add column if not exists birthday_day smallint,
  add column if not exists birthday_year smallint,
  add column if not exists show_age boolean not null default true;

comment on column public.profiles.birthday_month is
  'The user''s own birthday (1-12), with birthday_day; both null when not set.';
comment on column public.profiles.birthday_year is
  'Optional birth year, for "turning 34". Never shown to anyone else.';
comment on column public.profiles.show_age is
  '"Show my age": the age appears on the day and in lists (needs a year).';

-- ---- 2. Rules that don't depend on today ------------------------------------------

alter table public.profiles drop constraint if exists profiles_birthday_valid;
alter table public.profiles add constraint profiles_birthday_valid check (
  (birthday_month is null) = (birthday_day is null)
  and (birthday_month is null or birthday_month between 1 and 12)
  and (
    birthday_day is null
    or birthday_day between 1 and case
      when birthday_month = 2 then 29 -- 29 February; the year is checked below
      when birthday_month in (4, 6, 9, 11) then 30
      else 31
    end
  )
  and (birthday_year is null or (birthday_month is not null and birthday_year >= 1900))
);

-- ---- 3. Rules that depend on today, or on the year ---------------------------------
-- A CHECK can't call now(), so a trigger refuses a year (or a full date) in
-- the future, and 29 February in a year that had none. Same rules as
-- everyone else's birthdays (core validateBirthDate).

create or replace function public.profiles_birthday_rules()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.birthday_year is not null then
    if new.birthday_month = 2 and new.birthday_day = 29
      and not (new.birthday_year % 4 = 0 and (new.birthday_year % 100 <> 0 or new.birthday_year % 400 = 0))
    then
      raise exception '% had no 29 February', new.birthday_year using errcode = '23514';
    end if;
    if make_date(new.birthday_year, new.birthday_month, new.birthday_day) > current_date then
      raise exception 'The birthday can''t be in the future' using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function public.profiles_birthday_rules() from public, anon, authenticated;

drop trigger if exists profiles_birthday_rules on public.profiles;
create trigger profiles_birthday_rules
  before insert or update of birthday_month, birthday_day, birthday_year on public.profiles
  for each row execute function public.profiles_birthday_rules();

-- ---- 4. Birthday greetings sent ------------------------------------------------------
-- One per user, birthday and channel, claimed before sending (like
-- reminder_deliveries, which can't be used: it needs a person). Failed sends
-- are retried by later runs, up to the worker's attempt limit.

create table if not exists public.own_birthday_deliveries (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  birthday_date date not null,
  channel text not null check (channel in ('push', 'email')),
  status text not null default 'sending' check (status in ('sending', 'sent', 'failed')),
  attempts smallint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, birthday_date, channel)
);

create index if not exists own_birthday_deliveries_created_at_idx
  on public.own_birthday_deliveries (created_at);

comment on table public.own_birthday_deliveries is
  'Birthday greetings sent to users, written by the server worker only.';

-- Server only: RLS on with no policies, and no grants to app roles.
alter table public.own_birthday_deliveries enable row level security;
revoke all on public.own_birthday_deliveries from anon, authenticated;

commit;
