-- Confetti: birthday reminders (Phase 7). See docs/notifications.md.
--
-- Adds:
--   reminder_settings    one row per user: schedule, delivery time, channels.
--                        No row = the defaults below (the apps create it on
--                        first save).
--   people.remind_*      per-person overrides; null = follow the user's
--                        schedule.
--   push_devices         one row per signed-in phone (Expo push token).
--                        Registered through register_push_device(), which
--                        moves a token to whoever is signed in on that phone.
--   reminder_deliveries  what has been sent. Written only by the server
--                        worker; the unique key stops any reminder being sent
--                        twice.
--
-- Additive: new tables, three new nullable columns, one function. Nothing is
-- changed or dropped and existing rows are untouched. Safe to apply before
-- the app code that uses it is deployed.
--
-- Verify afterwards: supabase/tests/reminders_rls.sql (rolled back).

begin;

-- ---- reminder_settings ------------------------------------------------------

create table public.reminder_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  week_before boolean not null default true,
  day_before boolean not null default true,
  on_the_day boolean not null default true,
  -- Local time in profiles.time_zone, on a 15-minute step (the worker runs
  -- every 15 minutes).
  delivery_time time not null default '09:00'
    check (
      extract(second from delivery_time) = 0
      and extract(minute from delivery_time)::int % 15 = 0
    ),
  push_enabled boolean not null default true,
  email_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

comment on table public.reminder_settings is
  'Per-user reminder schedule, delivery time and channels. Missing row = defaults.';

alter table public.reminder_settings enable row level security;

create policy "Users can view their own reminder settings"
  on public.reminder_settings for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own reminder settings"
  on public.reminder_settings for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own reminder settings"
  on public.reminder_settings for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.reminder_settings from anon;
grant select, insert, update on public.reminder_settings to authenticated;

create function public.reminder_settings_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger reminder_settings_touch
  before update on public.reminder_settings
  for each row execute function public.reminder_settings_touch();

-- ---- per-person overrides -----------------------------------------------------

-- Covered by the existing people policies (owner-only update).
alter table public.people
  add column remind_week_before boolean,
  add column remind_day_before boolean,
  add column remind_on_the_day boolean;

comment on column public.people.remind_week_before is
  'Null = follow reminder_settings.week_before.';

-- ---- push_devices -------------------------------------------------------------

create table public.push_devices (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  -- ExponentPushToken[...] / ExpoPushToken[...]
  token text not null unique
    check (char_length(token) <= 200 and token ~ '^Expo(nent)?PushToken\[[^]]+\]$'),
  platform text not null check (platform in ('ios', 'android')),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index push_devices_user_id_idx on public.push_devices (user_id);

comment on table public.push_devices is
  'Phones that receive push reminders. Insert through register_push_device().';

alter table public.push_devices enable row level security;

-- Users see and remove their own devices; adding goes through the function
-- below so a token can move between accounts on the same phone.
create policy "Users can view their own devices"
  on public.push_devices for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can remove their own devices"
  on public.push_devices for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.push_devices from anon;
grant select, delete on public.push_devices to authenticated;

-- Registers this phone for the signed-in user. If the token belonged to
-- another account (someone else signed in on this phone before), it moves:
-- a phone only ever gets the current user's reminders.
create function public.register_push_device(p_token text, p_platform text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  insert into public.push_devices (user_id, token, platform)
  values (uid, p_token, p_platform)
  on conflict (token) do update
    set user_id = excluded.user_id,
        platform = excluded.platform,
        last_seen_at = now();
end;
$$;

revoke execute on function public.register_push_device(text, text) from public, anon;
grant execute on function public.register_push_device(text, text) to authenticated;

-- ---- reminder_deliveries ------------------------------------------------------

create table public.reminder_deliveries (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  person_id bigint not null references public.people (id) on delete cascade,
  -- The birthday this reminder is about (this year's date, as shown).
  birthday_date date not null,
  kind text not null check (kind in ('week_before', 'day_before', 'on_the_day')),
  channel text not null check (channel in ('push', 'email')),
  status text not null default 'sending' check (status in ('sending', 'sent', 'failed')),
  attempts smallint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (person_id, birthday_date, kind, channel)
);

create index reminder_deliveries_user_id_idx on public.reminder_deliveries (user_id);
create index reminder_deliveries_created_at_idx on public.reminder_deliveries (created_at);

comment on table public.reminder_deliveries is
  'Sent reminders, written by the server worker only. Unique key prevents duplicates.';

-- Server only: RLS on with no policies, and no grants to app roles.
alter table public.reminder_deliveries enable row level security;
revoke all on public.reminder_deliveries from anon, authenticated;

commit;
