-- Confetti: ten circle colours, one per circle (Phase 7.9, part 1).
--
-- Palette (packages/core/src/palette.ts), key and hex:
--   red #c0492f · amber #e0a33c · olive #8f8a35 · sage #6e9e6a · teal #2a7b78
--   sky #79add6 · navy #2e4a6b · lavender #bfa8e8 · plum #7b3d6b · rose #e68fab
--
-- What it does
--   1. Adds circles.colour_key (the colour's key, e.g. 'teal') and
--      circles.needs_colour. The hex column `colour` stays for now, so the
--      app version that is live while this runs keeps working; a later
--      clean-up migration removes it.
--   2. Lets the hex column hold any of the ten colours (was five).
--   3. Fills colour_key from each circle's hex.
--   4. Flags clashes: where one user has several circles on one colour, the
--      oldest (lowest id) keeps it and the others get needs_colour = true.
--      No colour is changed; the user picks a new one in the app.
--   5. Rules: colour_key must be one of the ten, and a user can't have two
--      unflagged circles on the same colour (so at most ten).
--   6. A trigger keeps colour and colour_key in step whichever one a client
--      writes, and keeps needs_colour under the database's control: new
--      circles are never flagged, picking a new colour clears the flag, a
--      client may clear it to claim its own colour once free, and no client
--      can set it.
--
-- RLS: unchanged. The owner-only policies on circles cover the new columns.
--
-- Additive, one transaction (nothing changes if any step fails), and safe to
-- re-run. Undo: supabase/rollback/20261216120000_circle_colour_keys_rollback.sql
--
-- Preview before running (read-only): circles and clashes per user.
--   select user_id, count(*) as circles,
--          count(*) - count(distinct lower(colour)) as clashes
--   from public.circles group by user_id order by circles desc;
--
-- Verify after running:
--   select count(*) from public.circles where colour_key is null;      -- 0
--   select count(*) from public.circles where needs_colour;            -- the clash total above
--   select indexname from pg_indexes where indexname = 'circles_user_colour_unique';  -- 1 row
--   select tgname from pg_trigger where tgname = 'circles_sync_colour';               -- 1 row
-- Then run supabase/tests/circle_colours.sql: it should say PASSED.

begin;

-- 0. On a re-run, take the sync trigger off first so it can't undo the flags
--    written in step 4. Step 6 puts it back.
drop trigger if exists circles_sync_colour on public.circles;

-- 1. New columns.
alter table public.circles add column if not exists colour_key text;
alter table public.circles add column if not exists needs_colour boolean not null default false;

comment on column public.circles.colour_key is
  'Circle colour key (red, amber, olive, sage, teal, sky, navy, lavender, plum, rose).';
comment on column public.circles.needs_colour is
  'Shared its colour before Phase 7.9 (or is past the tenth): shown, but doesn''t hold the colour. Set only by the database.';

-- 2. The hex check grows from five colours to ten.
alter table public.circles drop constraint if exists circles_colour_palette;
alter table public.circles add constraint circles_colour_palette check (lower(colour) in (
  '#c0492f', '#e0a33c', '#8f8a35', '#6e9e6a', '#2a7b78',
  '#79add6', '#2e4a6b', '#bfa8e8', '#7b3d6b', '#e68fab'));

-- Key -> hex (null for anything that isn't a key).
create or replace function public.circle_colour_hex(key text) returns text
language sql immutable
set search_path = ''
as $$
  select case key
    when 'red' then '#c0492f' when 'amber' then '#e0a33c'
    when 'olive' then '#8f8a35' when 'sage' then '#6e9e6a'
    when 'teal' then '#2a7b78' when 'sky' then '#79add6'
    when 'navy' then '#2e4a6b' when 'lavender' then '#bfa8e8'
    when 'plum' then '#7b3d6b' when 'rose' then '#e68fab'
  end
$$;

-- Hex -> key (null for anything that isn't a palette colour).
create or replace function public.circle_colour_key(hex text) returns text
language sql immutable
set search_path = ''
as $$
  select k from unnest(array['red', 'amber', 'olive', 'sage', 'teal',
                             'sky', 'navy', 'lavender', 'plum', 'rose']) as k
  where public.circle_colour_hex(k) = lower(hex)
$$;

-- 3. Keys for every circle that doesn't have one yet.
update public.circles
set colour_key = public.circle_colour_key(colour)
where colour_key is null;

-- 4. Flag clashes. Within one user's circles on one colour, every circle
--    except the oldest unflagged one gets flagged. Re-running flags nothing
--    new: each colour then has at most one unflagged circle.
update public.circles c
set needs_colour = true
where not c.needs_colour
  and exists (
    select 1 from public.circles o
    where o.user_id = c.user_id
      and o.colour_key = c.colour_key
      and not o.needs_colour
      and o.id < c.id
  );

-- 5. Rules.
alter table public.circles drop constraint if exists circles_colour_key_valid;
alter table public.circles add constraint circles_colour_key_valid
  check (colour_key is not null and public.circle_colour_hex(colour_key) is not null);

create unique index if not exists circles_user_colour_unique
  on public.circles (user_id, colour_key)
  where not needs_colour;

-- 6. Keep colour and colour_key in step; keep needs_colour server-owned.
create or replace function public.circles_sync_colour() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- The previous app version changes only the hex: work the key out again.
  if tg_op = 'UPDATE'
     and new.colour_key is not distinct from old.colour_key
     and lower(new.colour) is distinct from lower(old.colour) then
    new.colour_key := null;
  end if;
  if new.colour_key is null then
    new.colour_key := public.circle_colour_key(new.colour);
  end if;
  -- The hex always follows the key (a bad key fails the checks).
  new.colour := coalesce(public.circle_colour_hex(new.colour_key), new.colour);

  if tg_op = 'INSERT' then
    new.needs_colour := false;
  elsif new.colour_key is distinct from old.colour_key then
    new.needs_colour := false; -- a new colour was picked
  else
    -- A client may clear the flag (claim its own colour once it's free; the
    -- unique index refuses if it isn't) but never set it.
    new.needs_colour := old.needs_colour and new.needs_colour;
  end if;
  return new;
end;
$$;

create trigger circles_sync_colour
  before insert or update on public.circles
  for each row execute function public.circles_sync_colour();

commit;
