-- Confetti: checks for migration 20261211120000_reminders.sql.
-- Run in the Supabase SQL Editor after the migration, with at least two users
-- in auth.users. Everything runs in a block that is always rolled back.
--
-- Output: a "result" table; the first row is PASSED or FAILED.

do $$
declare
  user_a uuid;
  user_b uuid;
  b_person bigint;
  n integer;
  outcome text;
begin
  begin
    select id into user_a from auth.users order by created_at, id limit 1;
    select id into user_b from auth.users order by created_at, id offset 1 limit 1;
    if user_a is null or user_b is null then
      raise exception 'Need at least two users in auth.users';
    end if;

    -- Seed B (still privileged; rolled back at the end).
    insert into public.people (user_id, first_name, birth_day, birth_month)
    values (user_b, 'rls-test', 1, 1)
    returning id into b_person;
    insert into public.reminder_settings (user_id) values (user_b)
      on conflict (user_id) do nothing;
    insert into public.push_devices (user_id, token, platform)
    values (user_b, 'ExponentPushToken[rls-test-b]', 'ios');
    insert into public.reminder_deliveries (user_id, person_id, birthday_date, kind, channel)
    values (user_b, b_person, '2027-01-01', 'on_the_day', 'push');

    -- Duplicate deliveries are rejected.
    begin
      insert into public.reminder_deliveries (user_id, person_id, birthday_date, kind, channel)
      values (user_b, b_person, '2027-01-01', 'on_the_day', 'push');
      raise exception 'reminder_deliveries: duplicate accepted';
    exception when unique_violation then null;
    end;

    -- Delivery time must be on a 15-minute step.
    begin
      update public.reminder_settings set delivery_time = '09:10' where user_id = user_b;
      raise exception 'reminder_settings: 09:10 accepted';
    exception when check_violation then null;
    end;

    -- Act as user A, as the Data API would.
    execute 'set local role authenticated';
    perform set_config(
      'request.jwt.claims',
      json_build_object('sub', user_a, 'role', 'authenticated')::text,
      true
    );

    -- reminder_settings: own row only.
    select count(*) into n from public.reminder_settings where user_id = user_b;
    if n <> 0 then raise exception 'reminder_settings: A can read B''s row'; end if;
    update public.reminder_settings set email_enabled = true where user_id = user_b;
    get diagnostics n = row_count;
    if n <> 0 then raise exception 'reminder_settings: A updated B''s row'; end if;
    begin
      insert into public.reminder_settings (user_id) values (user_b);
      raise exception 'reminder_settings: A inserted a row for B';
    exception when insufficient_privilege or unique_violation then null;
    end;
    insert into public.reminder_settings (user_id, delivery_time) values (user_a, '08:30')
      on conflict (user_id) do update set delivery_time = excluded.delivery_time;

    -- push_devices: can't see or delete B's, can't insert directly.
    select count(*) into n from public.push_devices where user_id = user_b;
    if n <> 0 then raise exception 'push_devices: A can read B''s devices'; end if;
    delete from public.push_devices where user_id = user_b;
    get diagnostics n = row_count;
    if n <> 0 then raise exception 'push_devices: A deleted B''s devices'; end if;
    begin
      insert into public.push_devices (user_id, token, platform)
      values (user_a, 'ExponentPushToken[rls-test-a]', 'ios');
      raise exception 'push_devices: direct insert allowed';
    exception when insufficient_privilege then null;
    end;

    -- register_push_device: registers for the caller only.
    perform public.register_push_device('ExponentPushToken[rls-test-a]', 'ios');
    select count(*) into n from public.push_devices
      where token = 'ExponentPushToken[rls-test-a]' and user_id = user_a;
    if n <> 1 then raise exception 'register_push_device: not registered for A'; end if;
    begin
      perform public.register_push_device('not-a-token', 'ios');
      raise exception 'register_push_device: invalid token accepted';
    exception when check_violation then null;
    end;

    -- reminder_deliveries: no access at all.
    begin
      select count(*) into n from public.reminder_deliveries;
      raise exception 'reminder_deliveries: A can read the table';
    exception when insufficient_privilege then null;
    end;

    -- people overrides: A can't change B's.
    update public.people set remind_on_the_day = false where id = b_person;
    get diagnostics n = row_count;
    if n <> 0 then raise exception 'people: A changed B''s reminder override'; end if;

    raise exception using errcode = 'RLS01', message = 'done';
  exception
    when sqlstate 'RLS01' then
      outcome := 'PASSED: reminder tables are isolated and duplicates are blocked';
    when others then
      outcome := 'FAILED: ' || sqlerrm;
  end;

  perform set_config('confetti.reminders_result', outcome, false);
end;
$$;

select current_setting('confetti.reminders_result') as result;
