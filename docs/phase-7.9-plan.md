# Phase 7.9 — Ten circle colours, and your own birthday: plan

Status: **plan, awaiting the owner's approval. No code yet.**

Spec: `docs/phase 7.5/confetti_colours_and_your_bday.md` (it says "Phase 7.7";
renamed 7.9 because 7.7 became the domain work) and the PDF
`Confetti_Colours_and_Your_Birthday.pdf`. Where the PDF and the md disagree,
the md wins. Built before Phase 7.8 (iOS builds) while Apple reviews the
enrolment.

Two parts, built and tested separately, each with its own branch, migration
and PR:
- **Part 1:** ten circle colours, one per circle.
- **Part 2:** the user's own birthday ("The burst").

---

## Decisions (agreed 15 Dec 2026)

The six defaults in the spec (page 7 of the PDF):
1. **Next up:** your birthday shows only when it really is the next
   birthday, alongside anyone on the same day; it never jumps ahead of a
   sooner one (owner decision, 16 Dec 2026, replacing "first within 30
   days"). On
   the day, it becomes the greeting.
2. **Notification:** one on the day, on by default. No week-before or
   day-before reminders for yourself.
3. **Age:** shown only when a year is set and "Show my age" is on. "Show my
   age" is on by default.
4. **Counting:** you're not counted in dots, the count bubble, circles or
   search.
5. **All ten colours used:** new circles are blocked. There's no separate
   limit on circles, so in effect at most 10 per user.
6. **Existing clashes:** flagged with `needs_colour` and resolved by the
   user, never changed automatically.

Clarifications agreed with the owner:
- **Name:** Phase 7.9.
- **Storing colours:** keys go in a **new column** next to the hex one, so
  the live web app keeps working while the update rolls out. The hex column
  is removed later, in a separate clean-up migration.
- **Off-palette colours (black, maroon):** none are left; the Phase 7.5
  migration already mapped them. The only case left is **duplicates**, which
  everyone with more than five circles has today.
- **Users with more than 10 circles:** they keep every circle. The extras
  stay flagged until one is deleted, and new circles are blocked.
- **First name:** profiles store one `display_name`. The greeting uses its
  first word. With no name, it says just "Happy birthday".
- **The birthday notification** goes through the user's existing reminder
  channels:
  - email now;
  - push once Phase 7.8 is done.

  If they've turned email reminders off, they don't get it. There's no
  separate switch for it.
- **Next up order (superseded, see decision 1):** if your birthday is within 7 days, your card comes
  first even if someone else's birthday is sooner.

---

## Part 1 · Ten circle colours

### What the code does today
- `circles.colour` holds a hex value. The CHECK `circles_colour_palette`
  (migration `20261212120000`) only allows the five Phase 7.5 hexes.
- The five colours are in `packages/core/src/palette.ts`. `toPaletteColour`
  maps any hex to the nearest one.
- **Web** saves circles through the Server Actions `addCircle`, `editCircle`
  and `deleteCircle`. The colour is checked by `parseCircleFormData` →
  `validation/records.ts` (`isPaletteColour`).
- **Mobile** writes straight to Supabase from `DataProvider.tsx`, using the
  same validation helper.
- **Pickers:**
  - web: `components/circles/CircleColour.tsx`;
  - mobile: `components/circles/PalettePicker.tsx`, used in `CircleForm` and
    `app/circle/colour/[id].tsx`.
- `circles` has no `created_at`. "Oldest" means the lowest `id`, since ids
  only increase.

### Migration `20261216120000_circle_colour_keys.sql` (owner applies)
It's additive, runs in one transaction, and is safe to re-run.

```sql
begin;

-- 0. On a re-run, take the sync trigger (step 7) off first, so it can't undo
--    the flags written in step 5. Step 7 puts it back.
drop trigger if exists circles_sync_colour on public.circles;

-- 1. New columns. `colour` (hex) stays for now, so the deployed app keeps
--    working until the new code is live.
alter table public.circles add column if not exists colour_key text;
alter table public.circles add column if not exists needs_colour boolean not null default false;

-- 2. The hex check grows from 5 to 10 colours (old code can still write hex).
alter table public.circles drop constraint if exists circles_colour_palette;
alter table public.circles add constraint circles_colour_palette check (lower(colour) in (
  '#c0492f','#e0a33c','#8f8a35','#6e9e6a','#2a7b78',
  '#79add6','#2e4a6b','#bfa8e8','#7b3d6b','#e68fab'));

-- 3. Key <-> hex, in one place for SQL.
create or replace function public.circle_colour_hex(key text) returns text
language sql immutable as $$
  select case key
    when 'red' then '#c0492f' when 'amber' then '#e0a33c'
    when 'olive' then '#8f8a35' when 'sage' then '#6e9e6a'
    when 'teal' then '#2a7b78' when 'sky' then '#79add6'
    when 'navy' then '#2e4a6b' when 'lavender' then '#bfa8e8'
    when 'plum' then '#7b3d6b' when 'rose' then '#e68fab' end $$;

-- 4. Backfill keys from today's hexes (only rows without a key).
update public.circles c set colour_key = k.key
from (values ('red'),('amber'),('olive'),('sage'),('teal'),
             ('sky'),('navy'),('lavender'),('plum'),('rose')) as k(key)
where c.colour_key is null and lower(c.colour) = public.circle_colour_hex(k.key);

-- 5. Flag clashes: in each user's group of circles sharing a colour, the
--    oldest (lowest id) keeps it; the others need a new colour.
update public.circles c set needs_colour = true
where not c.needs_colour and exists (
  select 1 from public.circles o
  where o.user_id = c.user_id and o.colour_key = c.colour_key
    and not o.needs_colour and o.id < c.id);

-- 6. Rules.
alter table public.circles drop constraint if exists circles_colour_key_valid;
alter table public.circles add constraint circles_colour_key_valid
  check (colour_key is not null and public.circle_colour_hex(colour_key) is not null);
create unique index if not exists circles_user_colour_unique
  on public.circles (user_id, colour_key) where not needs_colour;

-- 7. Keep both columns in step, and keep `needs_colour` server-owned:
--    - a key or hex written by either version fills in the other;
--    - a new circle is never flagged;
--    - picking a new colour clears the flag;
--    - nothing else can set it.
create or replace function public.circles_sync_colour() returns trigger
language plpgsql as $$
begin
  if tg_op = 'UPDATE' and new.colour_key is not distinct from old.colour_key
     and lower(new.colour) is distinct from lower(old.colour) then
    new.colour_key := null;          -- old code changed the hex: re-derive
  end if;
  if new.colour_key is null then
    select k into new.colour_key from unnest(array['red','amber','olive','sage','teal',
      'sky','navy','lavender','plum','rose']) as k
    where public.circle_colour_hex(k) = lower(new.colour);
  end if;
  new.colour := public.circle_colour_hex(new.colour_key);
  if tg_op = 'INSERT' then
    new.needs_colour := false;
  elsif new.colour_key is distinct from old.colour_key then
    new.needs_colour := false;
  else
    new.needs_colour := old.needs_colour;
  end if;
  return new;
end $$;

drop trigger if exists circles_sync_colour on public.circles;
create trigger circles_sync_colour before insert or update on public.circles
  for each row execute function public.circles_sync_colour();

commit;
```

- **RLS:** no changes. The existing owner-only policies on `circles` cover
  the new columns.
- **Cap of 10:** the unique index means at most ten unflagged circles per
  user. A client can't set `needs_colour` itself, so it can't get round the
  limit.
- **Old code in the gap** between the migration and the deploy: the web app
  still writes hex and the trigger fills in the key. A clash is rejected, but
  the error says "You already have a circle with this name". That message is
  only wrong for those few minutes.
- **Preview before running:** count each user's circles and clashes
  (read-only).
  ```sql
  select user_id, count(*) as circles,
         count(*) - count(distinct lower(colour)) as clashes
  from public.circles group by user_id order by circles desc;
  ```
- **Verify after running:**
  - every row has a `colour_key`;
  - the clash count matches the number of `needs_colour = true` rows;
  - the index and trigger exist.
- **Rollback (separate file):** drop the trigger, the function, the index,
  `circles_colour_key_valid` and the two columns. Re-add the 5-colour check
  as `NOT VALID`, so rows already on the new colours don't block it.

### Core: `packages/core/src/palette.ts` (rewritten)
- **The palette:** `CIRCLE_PALETTE`, an ordered array of
  `{ key, name, colour, tint, discText }` in the spec's order (Red … Rose).
- **Helpers:**
  - the `CircleColourKey` type and `isCircleColourKey()`;
  - `getPaletteColour(key)`;
  - `getCircleColour(circle)`: works from `colour_key`, falling back to hex
    for rows saved before the migration.
- **`getAvailableColours(circles, editingCircleId?)`:** returns each colour
  as `available`, `current` or `taken`, with the owning circle's name, plus
  `freeCount`. Flagged circles don't hold a colour.
- **`validateCircleColour(key, circles, editingCircleId?)`:** returns null,
  or "{Colour} is already used by {circle}". Both apps call it before saving.
- **Removed:** `toPaletteColour` and the hue maths, which nothing will need
  after the migration. `getCircleTint` and `getDayMarkers` change to work
  from keys, with the same marker rules.
- **Disc text** comes from the palette's `discText` instead of
  `compareColours`, so the four dark colours get cream text as the spec says.
- **`errors.ts`:**
  - Postgres `23505` on `circles_user_colour_unique` →
    "{Colour} is already used by {circle}", after re-reading circles to name
    the owner;
  - the existing name-clash message stays for the name index.
- **`database.ts` and `CIRCLE_COLUMNS`:** gain `colour_key` and
  `needs_colour`.

### Web
- **Saving:**
  - `dataParsing` / `validation/records.ts` accept a colour key;
  - `addCircle` and `editCircle` re-check availability against the database
    before writing;
  - the duplicate error message maps as above.
- **Picker labels (changed 15 Dec 2026, owner):** no colour names or "Selected" under the swatches; only the owning circle's name under taken colours and "Current" when editing. Screen readers still hear the names.
- **`CircleColour.tsx`:**
  - a 5 × 2 grid of 46px swatches with names, and "{n} of 10 free";
  - Selected and Current shown as a ring with a page-colour gap;
  - Taken shown at 32% opacity with a diagonal line, the owner's name and
    `aria-disabled`;
  - clicking a taken swatch shows the inline hint.
- **`Circles.tsx` / `CircleCard`:**
  - a clash card for each flagged circle, with "Choose a colour for {circle}"
    opening that circle's colour panel;
  - when all ten are used, the dashed "All 10 colours are in use" card
    replaces "New circle". `AddCircleButton` is disabled with the same
    explanation.
- **Race:** if a save hits the unique index, the panel shows the error and
  refreshes, so the picker shows the colour as taken.

### Mobile
- **`DataProvider.tsx`:** `addCircle` and `editCircle` send `colour_key`,
  validate first and map `23505`. A save that fails reloads circles, so the
  picker shows the colour as taken.
- **`PalettePicker.tsx`:** the same states as the web picker, plus
  `accessibilityState.disabled` on taken colours and the hint.
- **`(tabs)/circles/index.tsx`:** the clash cards and the "all ten used"
  card. The + entry to a new circle is blocked with the explanation.
- **Discs, dots and tints** everywhere (`BirthdayRow`, `PeopleInitials`,
  calendar) read the key through core. `dev/samples.ts` and `design.tsx` are
  updated to match.

### Part 1 tests
- **Core unit tests:**
  - the palette order and keys;
  - `isCircleColourKey`;
  - `getAvailableColours`: available, current and taken; editing; all ten
    used; flagged circles;
  - `validateCircleColour`;
  - the `23505` mapping.
- **Database checks:** `supabase/tests/circle_colours.sql`, run by the
  owner in the SQL Editor inside a rolled-back transaction.
  - A user with clashes gets flagged; re-running changes nothing.
  - Inserting a duplicate is rejected, and so is an 11th circle.
  - Editing without changing the colour succeeds, even when flagged.
  - Changing the colour, or deleting the circle, frees the colour.
  - A client update can't set `needs_colour`.
  - The rollback works.
- **Manual, both apps:**
  - every picker state, and the hint;
  - clash cards;
  - the "all ten used" card;
  - two devices saving the same colour at once;
  - the calendar with all ten colours.

---

## Part 2 · Your own birthday

### Migration `20261217120000_own_birthday.sql` (owner applies)

```sql
begin;

alter table public.profiles
  add column if not exists birthday_month smallint,
  add column if not exists birthday_day smallint,
  add column if not exists birthday_year smallint,
  add column if not exists show_age boolean not null default true;

alter table public.profiles drop constraint if exists profiles_birthday_valid;
alter table public.profiles add constraint profiles_birthday_valid check (
  (birthday_month is null) = (birthday_day is null)
  and (birthday_month is null or birthday_month between 1 and 12)
  and (birthday_day is null or birthday_day between 1 and
        case when birthday_month = 2 then 29            -- 29 Feb always allowed
             when birthday_month in (4, 6, 9, 11) then 30 else 31 end)
  and (birthday_year is null or (birthday_month is not null and birthday_year >= 1900)));

-- The year can't be in the future. now() isn't allowed in a CHECK, so the
-- existing profile trigger pattern is used.
create or replace function public.profiles_birthday_year() returns trigger
language plpgsql as $$
begin
  if new.birthday_year > extract(year from now()) then
    raise exception 'birthday_year is in the future' using errcode = '23514';
  end if;
  return new;
end $$;
drop trigger if exists profiles_birthday_year on public.profiles;
create trigger profiles_birthday_year before insert or update on public.profiles
  for each row execute function public.profiles_birthday_year();

-- One birthday greeting per user, day and channel. The reminder worker uses
-- this; reminder_deliveries can't, because it needs a person.
create table if not exists public.own_birthday_deliveries (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  birthday_date date not null,
  channel text not null check (channel in ('push', 'email')),
  created_at timestamptz not null default now(),
  unique (user_id, birthday_date, channel)
);
alter table public.own_birthday_deliveries enable row level security;
-- No policies: only the server (secret key) reads and writes it, the same as
-- reminder_deliveries.

commit;
```

- **RLS check:** `profiles` has owner-only select, insert and update
  policies, and no delete policy. There are no views over `profiles`. The
  only other reader is the reminder worker, which uses the server-only
  secret key.
- **I'll extend `supabase/tests/rls_isolation.sql`** so that user B reading
  or updating user A's birthday is shown to fail.
- **Rollback:** drop the table, the trigger, the function, the constraint
  and the four columns.

### Core
- **`packages/core/src/ownBirthday.ts`:**
  - `getOwnBirthday(profile, today)` returns
    `{ date, daysUntil, isToday, turning? }`. It reuses `getBirthdayInYear`
    and `getNextBirthdayDate` (so 29 Feb falls on 28 Feb in non-leap years)
    and `getAgeTurning`. "Today" is the existing profile-time-zone date the
    apps already use.
  - `turning` is only set when there's a year and `show_age` is on.
  - `getGreetingName(displayName)` returns the first word, or nothing.
  - `formatOwnBirthdayDetail` produces "Sat 19 Dec · turning 34".
  - `OWN_BIRTHDAY_WINDOW_DAYS = 30`.
- **`calendar.ts`:** `getDayMarkers` gains an `isOwnBirthday` input:
  - the fill becomes ink;
  - other people's dots or count bubble stay;
  - you aren't counted.

  `formatDayLabel` adds "your birthday".
- **`reminders.ts`:** `formatReminderMessage` gains an optional own-birthday
  greeting:
  - title "Happy birthday, {name}";
  - body "{age} today.", or "Also celebrating: A and B." when others share
    the day;
  - any other reminders due that day follow, as now.
- **Validation:** an `ownBirthday` parser shared by both apps. It reuses
  `getDaysInMonth` (29 Feb allowed) and checks the year range.

### Web
- **Account:** a "Birthday" row in the Profile group showing a 16px mark and
  "19 December", or "Add yours" in coral. It opens `BirthdayPanel`, inside
  the existing panel and dialog pattern. The panel has:
  - month chips, then day chips, with invalid days disabled;
  - "Year (optional)";
  - a "Show my age" switch;
  - Remove and Save buttons.

  It saves through a new Server Action, `lib/actions/account/updateBirthday.ts`.
- **Calendar `CalendarDay`:**
  - an ink square with a cream extra-bold number;
  - four confetti pieces drawn in an SVG that overflows the cell, in the
    spec's cell coordinates scaled to the web cell size;
  - other people's dots stay on the square's edge;
  - the today and selected outlines still apply.
- **Next up (`NextUp.tsx`):**
  - **Within 7 days:** a "Your birthday" card goes first in the carousel:
    raised background, coral border, the mark on a light-coral disc, a coral
    countdown pill.
  - **On the day:** a "TODAY" greeting card, with:
    - the coral date label;
    - "Happy birthday, {name}" in Newsreader;
    - the age line;
    - scattered pieces.

    The normal Next up for others follows below it.
- **Upcoming:** your coral row in date order. Clicking it opens the Birthday
  panel on Account. It's left out of search.
- **On the day:**
  - the pieces burst outward (about 800 ms, ease-out, CSS keyframes) on the
    first visit that day;
  - `localStorage` keeps the last date it was shown, and
    `prefers-reduced-motion` shows the pieces still;
  - the header mark already shows its pieces, so nothing changes there.
- **Data:** the profile birthday is loaded with the existing profile query
  and passed down, the same way as the display name.

### Mobile
- **Account (`app/account/index.tsx`):** the Birthday row opens a new sheet,
  `app/account/birthday.tsx` (formSheet), with the same contents as the web
  panel. It saves to `profiles` through `DataProvider`.
- **Calendar `MonthCalendar`:** the own-birthday cell uses `react-native-svg`
  for the pieces, in the spec's exact coordinates for the 46pt cell.
- **`NextUp.tsx`:** the "Your birthday" card and the greeting card. Same
  rules as the web.
- **`upcoming.tsx`:** the coral row. Tapping it opens the birthday sheet, and
  it's left out of search.
- **Burst:**
  - built with React Native's `Animated`, which is already used;
  - `AccessibilityInfo.isReduceMotionEnabled()` shows the pieces still;
  - the last-shown date is stored with `expo-secure-store`, which is already
    installed. No new dependency.
- **Header:** `LogoMark` shows its pieces at small sizes on your birthday.

### Reminder worker (web, `lib/reminders`)
- **`run.ts`:** also selects the birthday columns from `profiles` for users
  who have a channel on. When their own birthday is today in their time
  zone, at their delivery time, it claims a row in `own_birthday_deliveries`
  per channel. The unique key stops a second send.
- **`plan.ts` / `send.ts`:**
  - **Combined message:** the greeting and that day's reminders go in one
    message per channel. Normal reminders keep their existing duplicate
    protection.
  - **Email subject:** "Happy birthday, {name}".
- **No advance reminders** for yourself.

### Part 2 tests
- **Core unit tests:**
  - `getOwnBirthday`: 29 Feb in leap and non-leap years, the year boundary
    (birthday on 2 Jan seen from 30 Dec), today, the time-zone date, with and
    without a year, `show_age` off;
  - `getGreetingName`;
  - day markers with your birthday alone, with 1–3 others and with 4 or
    more;
  - the greeting message with and without others;
  - the validation parser.
- **Web unit tests:** the worker plan picks up your birthday once per
  channel and never sends week-before or day-before reminders for it.
- **Database checks:**
  - the constraint rejects 31 Apr, a month without a day, and a future year,
    and accepts 29 Feb;
  - RLS isolation for the new columns;
  - `own_birthday_deliveries` isn't readable by clients.
- **Manual, both apps:**
  - setting, editing and removing your birthday;
  - the calendar cell alone, with others, as today and as the selected day;
  - Next up within and beyond 7 days, and the greeting on the day (tested
    by setting your birthday to today);
  - Reduce Motion on and off, and the burst running once per day;
  - Upcoming row, search excluding you;
  - a greeting email arriving at your delivery time.

---

## Order of work
1. **Part 1, on `feat/circle-colours`:**
   1. core palette and tests;
   2. migration SQL, which the owner previews and applies;
   3. web, then mobile;
   4. all checks;
   5. PR, then the owner tests on the preview and in Expo Go.
2. **Clean-up (later, after Part 1 has been live a while):** a migration
   that drops the hex `colour` column, its check and the sync trigger. It
   needs the owner's approval, because it removes a column.
3. **Part 2, on `feat/own-birthday`:** the same steps.

Each migration file states how to verify it and includes rollback SQL.

## Risks and limits
- **The migration flags clashes for most current users.** Anyone with more
  than five circles has at least one clash, so the clash card will be common
  on day one. That's expected and agreed.
- **Colour blindness:** Sage, Olive and Teal are close for red-green colour
  blindness. They differ in lightness, and names are always shown in pickers
  and day sheets, so colour is never the only cue.
- **The greeting is email-only until push works (7.8),** and only for users
  with email reminders on.
- **Dark mode is out of scope,** as in the spec.
- **Not built:** more than ten colours, sharing your birthday with others,
  and the gold, star and avatar-ring variants.
