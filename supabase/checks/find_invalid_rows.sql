-- Confetti: list rows that would break the checks added by
-- migrations/20261210120000_people_circles_checks.sql. Read-only.
--
-- Run it in the SQL Editor before that migration. No rows = safe to run the
-- migration. Otherwise fix or tell Claude about each row first.

select 'people' as table_name, id, user_id,
  case
    when char_length(btrim(first_name)) not between 1 and 60 then 'first_name empty or over 60 characters'
    when surname is not null and char_length(btrim(surname)) not between 1 and 60 then 'surname blank or over 60 characters'
    when birth_month not between 1 and 12 then 'birth_month not 1-12'
    when birth_year is not null and birth_year not between 1900 and 2100 then 'birth_year outside 1900-2100'
    when birth_day < 1 or birth_day > case
        when birth_month = 2 then
          case when birth_year is null
                 or (birth_year % 4 = 0 and (birth_year % 100 <> 0 or birth_year % 400 = 0))
               then 29 else 28 end
        when birth_month in (4, 6, 9, 11) then 30
        else 31
      end then 'date does not exist'
    when gift_notes is not null and char_length(gift_notes) > 2000 then 'gift_notes over 2000 characters'
  end as problem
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
   or (gift_notes is not null and char_length(gift_notes) > 2000)

union all

select 'circles', id, user_id,
  case
    when char_length(btrim(name)) not between 1 and 40 then 'name empty or over 40 characters'
    when colour !~ '^#[0-9A-Fa-f]{6}$' then 'colour is not #rrggbb: ' || colour
    when description is not null and char_length(description) > 200 then 'description over 200 characters'
  end
from public.circles
where char_length(btrim(name)) not between 1 and 40
   or colour !~ '^#[0-9A-Fa-f]{6}$'
   or (description is not null and char_length(description) > 200);
