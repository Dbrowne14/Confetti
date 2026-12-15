-- Undo 20261216120000_circle_colour_keys.sql (Phase 7.9, part 1).
--
-- Only run this if part 1 has to be withdrawn, and only after the app
-- version that reads colour_key has been rolled back too: that version
-- can't load circles without these columns.
--
-- Removes colour_key, needs_colour, the unique colour rule and the sync
-- trigger. Circles keep their hex colour (which already matches their key),
-- so nothing on screen changes. The five-colour check is put back as
-- NOT VALID: circles already on one of the five new colours keep them, and
-- only new writes are held to the five.
--
-- Verify after running:
--   select column_name from information_schema.columns
--   where table_name = 'circles' and column_name in ('colour_key', 'needs_colour');  -- 0 rows

begin;

drop trigger if exists circles_sync_colour on public.circles;
drop function if exists public.circles_sync_colour();
drop index if exists public.circles_user_colour_unique;
alter table public.circles drop constraint if exists circles_colour_key_valid;
alter table public.circles drop column if exists needs_colour;
alter table public.circles drop column if exists colour_key;
drop function if exists public.circle_colour_key(text);
drop function if exists public.circle_colour_hex(text);

alter table public.circles drop constraint if exists circles_colour_palette;
alter table public.circles
  add constraint circles_colour_palette
  check (colour in ('#c0492f', '#2e4a6b', '#6e9e6a', '#e0a33c', '#bfa8e8')) not valid;

commit;
