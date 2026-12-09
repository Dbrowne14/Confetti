-- Confetti: delete a user's birthdays and circles together with their account.
--
-- Today people.user_id and circles.user_id reference auth.users with the
-- default NO ACTION, so deleting an auth user that still has rows fails. With
-- ON DELETE CASCADE, deleting the auth user removes people, circles and
-- profiles in the same transaction: account deletion either fully succeeds or
-- changes nothing.
--
-- Also indexes the foreign-key columns. They are used by every RLS policy
-- (user_id = auth.uid()) and by the cascades, and Postgres doesn't index
-- foreign keys automatically.
--
-- No rows are changed. Each ALTER briefly locks its table while the existing
-- rows are re-checked (fast at this size).

begin;

alter table public.people
  drop constraint people_user_id_fkey,
  add constraint people_user_id_fkey
    foreign key (user_id) references auth.users (id) on delete cascade;

alter table public.circles
  drop constraint circles_user_id_fkey,
  add constraint circles_user_id_fkey
    foreign key (user_id) references auth.users (id) on delete cascade;

create index if not exists people_user_id_idx on public.people (user_id);
create index if not exists people_circle_id_idx on public.people (circle_id);
create index if not exists circles_user_id_idx on public.circles (user_id);

commit;

-- Check: both rows should show confdeltype = 'c' (cascade).
-- select conname, confdeltype from pg_constraint
-- where conname in ('people_user_id_fkey', 'circles_user_id_fkey');
