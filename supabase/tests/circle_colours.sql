-- Confetti: checks for one colour per circle (Phase 7.9, part 1).
-- Run in the Supabase SQL Editor AFTER migration 20261216120000, with at
-- least one user in auth.users.
--
-- It works on the oldest user's circles, acting as that user exactly as the
-- apps do (role authenticated, through RLS). To have all ten colours free
-- for the test, it first sets that user's real circles aside. Everything
-- runs in a block that is always rolled back, so no data changes are kept.
--
-- Output: a "result" table. The first row is PASSED or FAILED; further rows
-- list what was checked.

do $$
declare
  user_a uuid;
  c1 bigint;
  c2 bigint;
  flagged bigint;
  n integer;
  k text;
  hex text;
  flag boolean;
  notes text[] := '{}';
  outcome text;
begin
  begin
    select id into user_a from auth.users order by created_at, id limit 1;
    if user_a is null then raise exception 'Need a user in auth.users'; end if;

    -- Set the user's real circles aside (rolled back at the end): flagged
    -- circles don't hold a colour.
    alter table public.circles disable trigger circles_sync_colour;
    update public.circles set needs_colour = true where user_id = user_a;
    -- A clash left over from before Phase 7.9, to test resolving it.
    insert into public.circles (user_id, name, colour, colour_key, needs_colour)
    values (user_a, 'cc-test flagged', '#bfa8e8', 'lavender', true)
    returning id into flagged;
    alter table public.circles enable trigger circles_sync_colour;

    -- Act as the user, as the Data API would.
    execute 'set local role authenticated';
    perform set_config('request.jwt.claims',
      json_build_object('sub', user_a, 'role', 'authenticated')::text, true);

    -- New app: writes the key; the hex is filled in.
    insert into public.circles (user_id, name, colour_key)
    values (user_a, 'cc-test 1', 'teal') returning id, colour into c1, hex;
    if hex <> '#2a7b78' then raise exception 'key did not set the hex (got %)', hex; end if;
    notes := array_append(notes, 'OK: a key sets the matching hex');

    -- Previous app: writes only the hex; the key is filled in.
    insert into public.circles (user_id, name, colour)
    values (user_a, 'cc-test 2', '#8F8A35') returning id, colour_key into c2, k;
    if k <> 'olive' then raise exception 'hex did not set the key (got %)', k; end if;
    notes := array_append(notes, 'OK: a hex (from the previous app) sets the key');

    -- A second circle on the same colour is refused.
    begin
      insert into public.circles (user_id, name, colour_key) values (user_a, 'cc-test dup', 'teal');
      raise exception 'a duplicate colour was accepted';
    exception when unique_violation then
      notes := array_append(notes, 'OK: a duplicate colour is refused');
    end;

    -- Not a palette key is refused.
    begin
      insert into public.circles (user_id, name, colour_key) values (user_a, 'cc-test bad', 'coral');
      raise exception 'a non-palette colour was accepted';
    exception when check_violation or not_null_violation then
      notes := array_append(notes, 'OK: a colour outside the palette is refused');
    end;

    -- Renaming without changing the colour saves.
    update public.circles set name = 'cc-test 1 renamed' where id = c1;
    get diagnostics n = row_count;
    if n <> 1 then raise exception 'rename failed'; end if;
    notes := array_append(notes, 'OK: renaming keeps the colour and saves');

    -- A client can't flag a circle.
    update public.circles set name = 'cc-test 1', needs_colour = true where id = c1;
    select needs_colour into flag from public.circles where id = c1;
    if flag then raise exception 'a client set needs_colour'; end if;
    notes := array_append(notes, 'OK: a client can''t set needs_colour');

    -- Changing a colour frees the old one at once.
    update public.circles set colour_key = 'sky' where id = c1;
    insert into public.circles (user_id, name, colour_key) values (user_a, 'cc-test 3', 'teal');
    notes := array_append(notes, 'OK: changing a colour frees the old one');

    -- Deleting a circle frees its colour.
    delete from public.circles where id = c2;
    insert into public.circles (user_id, name, colour_key) values (user_a, 'cc-test 4', 'olive');
    notes := array_append(notes, 'OK: deleting a circle frees its colour');

    -- A flagged circle can be renamed while its colour is taken...
    insert into public.circles (user_id, name, colour_key) values (user_a, 'cc-test 5', 'lavender');
    update public.circles set name = 'cc-test flagged renamed' where id = flagged;
    select needs_colour into flag from public.circles where id = flagged;
    if not flag then raise exception 'renaming cleared the flag'; end if;
    -- ...can't claim it while another circle holds it...
    begin
      update public.circles set needs_colour = false where id = flagged;
      raise exception 'claimed a colour another circle holds';
    exception when unique_violation then null;
    end;
    -- ...and picking a free colour clears the flag.
    update public.circles set colour_key = 'plum' where id = flagged;
    select needs_colour into flag from public.circles where id = flagged;
    if flag then raise exception 'picking a new colour kept the flag'; end if;
    notes := array_append(notes, 'OK: a flagged circle renames, can''t claim a taken colour, and clears on a new one');

    -- Ten at most: fill the remaining colours, then an 11th is refused.
    -- In use now: sky, teal, olive, lavender, plum.
    foreach k in array array['red', 'amber', 'sage', 'navy', 'rose'] loop
      insert into public.circles (user_id, name, colour_key) values (user_a, 'cc-test ' || k, k);
    end loop;
    begin
      insert into public.circles (user_id, name, colour_key) values (user_a, 'cc-test 11', 'red');
      raise exception 'an 11th circle was accepted';
    exception when unique_violation then
      notes := array_append(notes, 'OK: an 11th circle is refused');
    end;

    -- Always undo everything above.
    raise exception using errcode = 'CC001', message = 'done';
  exception
    when sqlstate 'CC001' then
      outcome := 'PASSED: circle colour checks passed';
    when others then
      outcome := 'FAILED: ' || sqlerrm;
  end;

  perform set_config('confetti.cc_result',
    array_to_string(array[outcome] || notes, E'\n'), false);
end;
$$;

select string_to_table(current_setting('confetti.cc_result'), E'\n') as result;
