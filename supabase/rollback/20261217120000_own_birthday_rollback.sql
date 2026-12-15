-- Undo 20261217120000_own_birthday.sql.
--
-- DESTRUCTIVE: deletes every user's saved birthday and the record of
-- greetings sent. Only run it if the owner has decided to remove the
-- feature, and deploy code that doesn't read the birthday columns first
-- (the Phase 7.9 part 2 apps select them and would fail to load profiles).

begin;

drop table if exists public.own_birthday_deliveries;

drop trigger if exists profiles_birthday_rules on public.profiles;
drop function if exists public.profiles_birthday_rules();

alter table public.profiles drop constraint if exists profiles_birthday_valid;
alter table public.profiles
  drop column if exists show_age,
  drop column if exists birthday_year,
  drop column if exists birthday_day,
  drop column if exists birthday_month;

commit;
