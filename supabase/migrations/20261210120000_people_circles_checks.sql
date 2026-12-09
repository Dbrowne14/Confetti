-- Confetti: the database rejects impossible or oversized birthdays and circles.
--
-- The app already validates these in its Server Actions; these checks make the
-- same rules hold for every client (including the future mobile app and direct
-- Data API calls) without relying on client code.
--
-- people
--   * names: 1–60 characters after trimming (surname optional)
--   * birth_month 1–12; birth_year null or 1900–2100
--     ("not in the future" depends on today's date, so the app enforces it)
--   * birth_day must exist in that month: 29 Feb only with an unknown year or
--     a leap year; 30 Apr/Jun/Sep/Nov; 31 otherwise
--   * gift_notes up to 2000 characters
-- circles
--   * name 1–40 characters after trimming
--   * colour '#rrggbb' (what the colour picker sends)
--   * description up to 200 characters
--
-- Additive: only adds CHECK constraints; no rows are changed. It stops without
-- changing anything if existing rows break a rule: run
-- supabase/checks/find_invalid_rows.sql first to see them.

begin;

do $$
declare
  bad_people int;
  bad_circles int;
begin
  select count(*) into bad_people
  from public.people
  where char_length(btrim(first_name)) not between 1 and 60
     or (surname is not null and char_length(btrim(surname)) not between 1 and 60)
     or birth_month not between 1 and 12
     or (birth_year is not null and birth_year not between 1900 and 2100)
     or birth_day < 1
     or birth_day > case
          when birth_month = 2 then
            case when birth_year is null
                   or (birth_year % 4 = 0 and (birth_year % 100 <> 0 or birth_year % 400 = 0))
                 then 29 else 28 end
          when birth_month in (4, 6, 9, 11) then 30
          else 31
        end
     or (gift_notes is not null and char_length(gift_notes) > 2000);

  select count(*) into bad_circles
  from public.circles
  where char_length(btrim(name)) not between 1 and 40
     or colour !~ '^#[0-9A-Fa-f]{6}$'
     or (description is not null and char_length(description) > 200);

  if bad_people > 0 or bad_circles > 0 then
    raise exception
      '% people and % circles break the new rules. Run supabase/checks/find_invalid_rows.sql to see them.',
      bad_people, bad_circles;
  end if;
end;
$$;

alter table public.people
  add constraint people_first_name_length
    check (char_length(btrim(first_name)) between 1 and 60),
  add constraint people_surname_length
    check (surname is null or char_length(btrim(surname)) between 1 and 60),
  add constraint people_birth_month_range
    check (birth_month between 1 and 12),
  add constraint people_birth_year_range
    check (birth_year is null or birth_year between 1900 and 2100),
  add constraint people_birth_day_valid
    check (
      birth_day >= 1
      and birth_day <= case
        when birth_month = 2 then
          case when birth_year is null
                 or (birth_year % 4 = 0 and (birth_year % 100 <> 0 or birth_year % 400 = 0))
               then 29 else 28 end
        when birth_month in (4, 6, 9, 11) then 30
        else 31
      end
    ),
  add constraint people_gift_notes_length
    check (gift_notes is null or char_length(gift_notes) <= 2000);

alter table public.circles
  add constraint circles_name_length
    check (char_length(btrim(name)) between 1 and 40),
  add constraint circles_colour_hex
    check (colour ~ '^#[0-9A-Fa-f]{6}$'),
  add constraint circles_description_length
    check (description is null or char_length(description) <= 200);

commit;

-- Check: the nine constraints above should be listed (older checks from the
-- original schema may appear too).
-- select conrelid::regclass, conname from pg_constraint
-- where conname like 'people\_%' escape '\' and contype = 'c'
--    or conname like 'circles\_%' escape '\' and contype = 'c';
