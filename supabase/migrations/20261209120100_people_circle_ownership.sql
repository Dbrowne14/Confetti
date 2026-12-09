-- Confetti: a person can only be placed in a circle owned by the same user.
--
-- people.circle_id references circles(id) with no ownership check, and the
-- people RLS policies only check people.user_id. Foreign-key checks bypass
-- RLS, so a signed-in user calling the Data API directly could put their own
-- person into another user's circle (circle IDs are sequential), or probe
-- which circle IDs exist. They still can't read that circle.
--
-- Fix: make the foreign key cover (circle_id, user_id), so the referenced
-- circle must have the same owner. Deleting a circle still only clears
-- people.circle_id (SET NULL on that column alone; needs Postgres 15+).
--
-- Run AFTER 20261209120000_cascade_user_data.sql. It stops without changing
-- anything if existing rows already break the rule.

begin;

do $$
begin
  if exists (
    select 1
    from public.people p
    join public.circles c on c.id = p.circle_id
    where c.user_id <> p.user_id
  ) then
    raise exception
      'Some people are in another user''s circle. Review them before running this migration.';
  end if;
end;
$$;

-- Target for the composite foreign key (id alone is already unique).
alter table public.circles
  add constraint circles_id_user_id_key unique (id, user_id);

alter table public.people
  drop constraint people_circle_id_fkey,
  add constraint people_circle_id_fkey
    foreign key (circle_id, user_id)
    references public.circles (id, user_id)
    on delete set null (circle_id);

commit;
