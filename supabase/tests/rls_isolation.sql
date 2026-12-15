-- Confetti: data-isolation check between two real users.
-- Run in the Supabase SQL Editor AFTER the migrations (including Phase 7.9's
-- 20261216120000_circle_colour_keys and 20261217120000_own_birthday), with
-- at least two users in auth.users.
--
-- It gives user B a temporary circle and birthday, then acts as user A and
-- tries to read and change B's rows. All of it runs in a block that is always
-- rolled back, so no data changes are kept.
--
-- Output: a "result" table. The first row is PASSED or FAILED; any further
-- rows are details.

do $$
declare
  user_a uuid;
  user_b uuid;
  b_circle bigint;
  n integer;
  notes text[] := '{}';
  outcome text;
begin
  begin
    -- The two oldest users (read while still privileged).
    select id into user_a from auth.users order by created_at, id limit 1;
    select id into user_b from auth.users order by created_at, id offset 1 limit 1;
    if user_a is null or user_b is null then
      raise exception 'Need at least two users in auth.users';
    end if;

    -- Seed rows for B while still privileged (rolled back at the end).
    -- On a colour B isn't using (one colour per circle, Phase 7.9).
    insert into public.circles (user_id, name, colour_key)
    select user_b, 'rls-test', k
    from unnest(array['red', 'amber', 'olive', 'sage', 'teal',
                      'sky', 'navy', 'lavender', 'plum', 'rose']) as k
    where not exists (select 1 from public.circles c
                      where c.user_id = user_b and c.colour_key = k and not c.needs_colour)
    limit 1
    returning id into b_circle;
    if b_circle is null then raise exception 'User B uses all ten colours; delete one of B''s circles first'; end if;
    insert into public.people (user_id, first_name, birth_day, birth_month, circle_id)
    values (user_b, 'rls-test', 1, 1, b_circle);
    -- B's own birthday (Phase 7.9).
    update public.profiles set birthday_month = 3, birthday_day = 14, birthday_year = 1990
    where id = user_b;

    -- Act as user A, exactly as the Data API would.
    execute 'set local role authenticated';
    perform set_config(
      'request.jwt.claims',
      json_build_object('sub', user_a, 'role', 'authenticated')::text,
      true
    );

    -- profiles: A sees only their own row and can't touch B's.
    select count(*) into n from public.profiles;
    if n <> 1 then raise exception 'profiles: A can see % rows (expected 1)', n; end if;

    update public.profiles set display_name = 'rls-test' where id = user_b;
    get diagnostics n = row_count;
    if n <> 0 then raise exception 'profiles: A updated B''s profile'; end if;

    -- B's own birthday: A can't see it or change it.
    select count(*) into n from public.profiles where id = user_b and birthday_month is not null;
    if n <> 0 then raise exception 'profiles: A can read B''s birthday'; end if;
    update public.profiles set birthday_month = 1, birthday_day = 1 where id = user_b;
    get diagnostics n = row_count;
    if n <> 0 then raise exception 'profiles: A changed B''s birthday'; end if;
    notes := array_append(notes, 'OK: A can''t read or change B''s birthday');

    begin
      insert into public.profiles (id) values (user_b);
      raise exception 'profiles: A inserted a profile for B';
    exception when insufficient_privilege or unique_violation then
      null; -- blocked by RLS (or B's row already exists and stays unchanged)
    end;

    begin
      update public.profiles set id = user_b where id = user_a;
      get diagnostics n = row_count;
      if n <> 0 then raise exception 'profiles: A re-assigned their profile to B'; end if;
    exception when insufficient_privilege or unique_violation then
      null;
    end;

    -- people / circles: A can't read or change B's rows.
    select count(*) into n from public.people where user_id = user_b;
    if n <> 0 then raise exception 'people: A can read % of B''s rows', n; end if;
    select count(*) into n from public.circles where user_id = user_b;
    if n <> 0 then raise exception 'circles: A can read % of B''s rows', n; end if;

    update public.people set first_name = first_name where user_id = user_b;
    get diagnostics n = row_count;
    if n <> 0 then raise exception 'people: A updated B''s rows'; end if;
    delete from public.people where user_id = user_b;
    get diagnostics n = row_count;
    if n <> 0 then raise exception 'people: A deleted B''s rows'; end if;
    update public.circles set name = name where user_id = user_b;
    get diagnostics n = row_count;
    if n <> 0 then raise exception 'circles: A updated B''s rows'; end if;
    delete from public.circles where user_id = user_b;
    get diagnostics n = row_count;
    if n <> 0 then raise exception 'circles: A deleted B''s rows'; end if;

    begin
      insert into public.circles (user_id, name, colour_key) values (user_b, 'rls-test 2', 'red');
      raise exception 'circles: A inserted a circle owned by B';
    exception when insufficient_privilege then null;
    end;

    begin
      insert into public.people (user_id, first_name, birth_day, birth_month)
      values (user_b, 'rls-test', 1, 1);
      raise exception 'people: A inserted a birthday owned by B';
    exception when insufficient_privilege then null;
    end;

    -- Fixed by migration 20261209120100: A can't put a person in B's circle.
    begin
      insert into public.people (user_id, first_name, birth_day, birth_month, circle_id)
      values (user_a, 'rls-test', 1, 1, b_circle);
      raise exception 'people: A put their person into B''s circle (run migration 20261209120100)';
    exception when foreign_key_violation then
      notes := array_append(notes, 'OK: a person can''t be put in another user''s circle');
    end;

    -- Always undo everything above.
    raise exception using errcode = 'RLS01', message = 'done';
  exception
    when sqlstate 'RLS01' then
      outcome := 'PASSED: RLS isolation checks passed';
    when others then
      outcome := 'FAILED: ' || sqlerrm;
  end;

  perform set_config(
    'confetti.rls_result',
    array_to_string(array[outcome] || notes, E'\n'),
    false
  );
end;
$$;

select string_to_table(current_setting('confetti.rls_result'), E'\n') as result;
