-- Confetti: checks for the user's own birthday (Phase 7.9, part 2).
-- Run in the Supabase SQL Editor AFTER migration 20261217120000, with at
-- least one user in auth.users.
--
-- It acts as the oldest user exactly as the apps do (role authenticated,
-- through RLS). Everything runs in a block that is always rolled back, so
-- no data changes are kept.
--
-- Output: a "result" table. The first row is PASSED or FAILED; further rows
-- list what was checked.

do $$
declare
  user_a uuid;
  n integer;
  age_on boolean;
  next_year integer := extract(year from current_date)::integer + 1;
  notes text[] := '{}';
  outcome text;
begin
  begin
    select id into user_a from auth.users order by created_at, id limit 1;
    if user_a is null then raise exception 'Need a user in auth.users'; end if;

    -- Act as the user, as the Data API would.
    execute 'set local role authenticated';
    perform set_config('request.jwt.claims',
      json_build_object('sub', user_a, 'role', 'authenticated')::text, true);

    -- Set, change and remove, as both apps do.
    update public.profiles set birthday_month = 12, birthday_day = 19, birthday_year = 1992, show_age = true
    where id = user_a;
    get diagnostics n = row_count;
    if n <> 1 then raise exception 'the user could not save their birthday'; end if;
    update public.profiles set birthday_year = null, show_age = false where id = user_a;
    select show_age into age_on from public.profiles where id = user_a;
    if age_on then raise exception 'show_age did not save'; end if;
    update public.profiles set birthday_month = null, birthday_day = null, birthday_year = null, show_age = true
    where id = user_a;
    notes := array_append(notes, 'OK: a birthday can be set, changed and removed');

    -- 29 February: always without a year, and in a leap year.
    update public.profiles set birthday_month = 2, birthday_day = 29, birthday_year = null where id = user_a;
    update public.profiles set birthday_year = 1992 where id = user_a;
    notes := array_append(notes, 'OK: 29 February is accepted (no year, and 1992)');

    begin
      update public.profiles set birthday_year = 1991 where id = user_a;
      raise exception '29 February 1991 was accepted';
    exception when check_violation then
      notes := array_append(notes, 'OK: 29 February in a non-leap year is refused');
    end;

    begin
      update public.profiles set birthday_month = 4, birthday_day = 31, birthday_year = null where id = user_a;
      raise exception '31 April was accepted';
    exception when check_violation then
      notes := array_append(notes, 'OK: 31 April is refused');
    end;

    begin
      update public.profiles set birthday_month = 5, birthday_day = null, birthday_year = null where id = user_a;
      raise exception 'a month without a day was accepted';
    exception when check_violation then
      notes := array_append(notes, 'OK: a month without a day is refused');
    end;

    begin
      update public.profiles set birthday_month = 1, birthday_day = 1, birthday_year = next_year where id = user_a;
      raise exception 'a future year was accepted';
    exception when check_violation then
      notes := array_append(notes, 'OK: a future year is refused');
    end;

    begin
      update public.profiles set birthday_month = 1, birthday_day = 1, birthday_year = 1850 where id = user_a;
      raise exception 'a year before 1900 was accepted';
    exception when check_violation then
      notes := array_append(notes, 'OK: a year before 1900 is refused');
    end;

    -- The greeting record is server-only.
    begin
      select count(*) into n from public.own_birthday_deliveries;
      raise exception 'the user could read own_birthday_deliveries';
    exception when insufficient_privilege then
      notes := array_append(notes, 'OK: own_birthday_deliveries isn''t readable by the apps');
    end;
    begin
      insert into public.own_birthday_deliveries (user_id, birthday_date, channel)
      values (user_a, current_date, 'email');
      raise exception 'the user could write own_birthday_deliveries';
    exception when insufficient_privilege then
      notes := array_append(notes, 'OK: own_birthday_deliveries isn''t writable by the apps');
    end;

    -- Always undo everything above.
    raise exception using errcode = 'OB001', message = 'done';
  exception
    when sqlstate 'OB001' then
      outcome := 'PASSED: own birthday checks passed';
    when others then
      outcome := 'FAILED: ' || sqlerrm;
  end;

  perform set_config('confetti.ob_result',
    array_to_string(array[outcome] || notes, E'\n'), false);
end;
$$;

select string_to_table(current_setting('confetti.ob_result'), E'\n') as result;
