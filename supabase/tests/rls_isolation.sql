-- Confetti: data-isolation check between two real users.
-- Run in the Supabase SQL Editor AFTER the profiles migration, with at least
-- two users in auth.users. Everything runs inside a transaction that is
-- rolled back at the end, so no data changes are kept.
--
-- Success: the script finishes with "RLS isolation checks passed" in the
-- messages. Any failure stops with an exception naming the problem.
-- NOTICE lines are findings to review, not failures.

begin;

create temp table _rls_users on commit drop as
select id from auth.users order by created_at limit 2;

do $$
declare
  user_a uuid;
  user_b uuid;
  b_circle bigint;
  n integer;
begin
  select id into user_a from _rls_users order by id limit 1;
  select id into user_b from _rls_users order by id desc limit 1;
  if user_a is null or user_a = user_b then
    raise exception 'Need at least two users in auth.users';
  end if;

  -- Read one of B's circles while still privileged (may be null).
  select id into b_circle from public.circles where user_id = user_b limit 1;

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
    insert into public.circles (user_id, name, colour) values (user_b, 'rls-test', '#000000');
    raise exception 'circles: A inserted a circle owned by B';
  exception when insufficient_privilege then null;
  end;

  -- Known open question (pre-existing, not part of this change): can A put
  -- their own person into B's circle? Reported, not failed.
  if b_circle is not null then
    begin
      insert into public.people (user_id, first_name, birth_day, birth_month, circle_id)
      values (user_a, 'rls-test', 1, 1, b_circle);
      raise notice 'FINDING: A can assign their person to B''s circle (circle_id is not ownership-checked)';
    exception when others then
      raise notice 'OK: assigning a person to another user''s circle is blocked (%)', sqlerrm;
    end;
  else
    raise notice 'Skipped cross-user circle check: B has no circles';
  end if;

  raise notice 'RLS isolation checks passed';
end;
$$;

rollback;
