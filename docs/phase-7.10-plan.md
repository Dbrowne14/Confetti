# Phase 7.10 — Gift ideas (plan)

Owner request, 15 Dec 2026. Spec: `docs/additional_phase/additional_phase_gift.md`
and `Confetti Gift Ideas (5).pdf` (6 pages; the spec wins where they
disagree). **Status: paused 16 Dec 2026; the feature awaits the owner's
approval, and Phase 7.8 goes first. No code until it's approved.**

The single "Gift notes" text field becomes **Gift ideas**: a list of specific
ideas per person, captured from the person page or the + menu, with a quiet
icon in Upcoming, the day sheet and Next up.

---

## Decisions (agreed 15 Dec 2026)

1. **Name:** Phase 7.10, before Phase 7.8.
2. **Moving existing notes:** a one-line note of up to 120 characters becomes
   just the title (no duplicate "Note"). A longer or multi-line note becomes
   title = first non-empty line (120 characters max) and note = the full
   original text. Nothing is lost.
3. **Detail sheet:** saves as you go. The header has only **Done**; swiping
   down (mobile) or closing (web) does the same. An empty title is refused
   and the previous title restored. Mark as bought and Delete apply at once.
4. **Add birthday form:** its "Gift notes" box becomes an optional one-line
   **"Gift idea"** field that saves the person's first idea.
5. **Delete idea:** asks for confirmation ("Delete this idea?"), no Undo
   toast.
6. **Fonts:** the app's own (Geist, Fraunces), not the spec's Figtree and
   Newsreader, as in Phase 7.9.
7. **Ids:** `people.id` is a number (`bigint`), not a UUID, so `gift_ideas`
   uses `bigint` ids too, like every other table.
8. **Counts** ("Gift ideas · 3", "3 ideas" in the picker) include bought ideas.

---

## What the code does today

- `people.gift_notes` (text, up to 2,000 characters) holds one free-text note.
  - **Web:** edited in the person drawer (`components/profile/GiftNotes.tsx`,
    Server Action `updateGiftNotes`) and as an optional box in Add birthday
    (`birthdayForm/AddBirthday.tsx`, `addPerson`).
  - **Mobile:** edited on the person screen (`app/person/[id].tsx`,
    `GiftNotes` → `DataProvider.updateGiftNotes`) and in Add birthday
    (`components/birthday/BirthdayForm.tsx`).
- **Person screens** show the identity row, a large next-birthday countdown,
  Gift notes, Reminders and Delete.
- **+ button:**
  - Mobile: the coral + beside the tab bar (`navigation/FloatingTabBar.tsx`)
    goes straight to `/add-birthday`.
  - Web: the coral "+ Add birthday" in the header
    (`birthdayForm/AddBirthdayButton.tsx`).
- **Lists:** Upcoming rows (`UpcomingBirthdayRow` on both apps), the
  calendar day sheet (web `PickDay`/`SelectedDay`; mobile `app/day/[date].tsx`)
  and Next up (`NextUp.tsx`; carousel by person, plus your own birthday card
  from Phase 7.9).
- **Toasts** on both apps show a message only; "View" needs a small addition.
- **`people` RLS:** owner-only select, insert, update and delete. The table
  and its policies predate tracked migrations; `supabase/tests/rls_isolation.sql`
  already checks them. `circles` is protected by a composite key
  (`unique (id, user_id)` plus a foreign key on both columns), and the same
  pattern is reused here.

---

## Database: migration `20261218120000_gift_ideas.sql` (owner applies)

Additive, one transaction, safe to re-run. The old `gift_notes` column is
kept; dropping it is a later change that needs approval.

```sql
begin;

-- Lets gift_ideas reference (person, owner) together, so an idea can only
-- point at one of its owner's people (as circles_id_user_id_key does).
alter table public.people drop constraint if exists people_id_user_id_key;
alter table public.people add constraint people_id_user_id_key unique (id, user_id);

create table if not exists public.gift_ideas (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  person_id bigint not null,
  title text not null check (title = btrim(title) and char_length(title) between 1 and 120),
  note text check (note is null or char_length(note) <= 2000),
  bought_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Ownership is enforced by this key: the person must belong to the same
  -- user. Deleting the person deletes their ideas.
  constraint gift_ideas_person_owner_fkey foreign key (person_id, user_id)
    references public.people (id, user_id) on delete cascade
);

create index if not exists gift_ideas_user_person_idx on public.gift_ideas (user_id, person_id);

alter table public.gift_ideas enable row level security;
-- One policy per action, owner only (the same rule as people and circles).
create policy "Users can view their own gift ideas" on public.gift_ideas
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can add their own gift ideas" on public.gift_ideas
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users can update their own gift ideas" on public.gift_ideas
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users can delete their own gift ideas" on public.gift_ideas
  for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.gift_ideas from anon;
grant select, insert, update, delete on public.gift_ideas to authenticated;

-- updated_at, set by the server (as profiles do).
-- (trigger function gift_ideas_touch: new.updated_at := now())

-- Copy existing gift notes: one idea per person with a non-empty note.
-- Re-running only adds notes not copied yet (matched on the original text),
-- so it can be run again after the new apps go live to catch any note
-- edited on the old version in between.
insert into public.gift_ideas (user_id, person_id, title, note, created_at)
select p.user_id, p.id, n.title, n.note, now()
from public.people p
cross join lateral (
  select left(btrim(line), 120) as title,
         case when <one line> and char_length(btrim(p.gift_notes)) <= 120
              then null else p.gift_notes end as note
  from <first non-empty line of p.gift_notes> as line
) n
where btrim(coalesce(p.gift_notes, '')) <> ''
  and not exists (select 1 from public.gift_ideas g
                  where g.person_id = p.id
                    and coalesce(g.note, g.title) = coalesce(n.note, n.title));

commit;
```

(Placeholders in `<>` are written out in the real file. The policies use
`drop policy if exists` first so the file can be re-run.)

- **Ownership:** enforced by the **composite foreign key**, not only by RLS.
  RLS stops a user touching anyone else's ideas; the key stops them attaching
  an idea to someone else's person even if they knew its id. The
  cascade comes from the same key.
- **The header will include** a read-only preview (how many people have
  notes, how many become one-line titles), verify queries (every non-empty
  note has an idea; counts match), and how to re-run.
- **Rollback** (`supabase/rollback/20261218120000_gift_ideas_rollback.sql`):
  drops the table, trigger, function and the `people_id_user_id_key`
  constraint. Gift notes are untouched, so nothing is lost; ideas added
  after the migration would be, so its header says so.
- **Tests** (`supabase/tests/gift_ideas.sql`, always rolled back): owner can
  add, edit, mark bought and delete; another user can't see or change them;
  an idea can't be attached to another user's person; deleting a person
  deletes their ideas; an empty or 121-character title is refused.
  `rls_isolation.sql` gains the cross-user checks too.

**Order:** apply the migration **before** the preview test and the merge
(the new apps read `gift_ideas`), then run the copy again after the
production deploy.

---

## Core (`@confetti/core`)

- **`giftIdeas.ts`:**
  - `GiftIdea` type and `toGiftIdea(row)`; `GIFT_IDEA_COLUMNS`.
  - `parseGiftIdeaInput({ title, note })`: title required (trimmed, 1–120),
    note optional (up to 2,000; empty becomes null).
  - `sortGiftIdeas`: not bought first, newest first; then bought, most
    recently bought first (ties by id).
  - `getGiftIndicator(ideas, nextBirthday, previousBirthday, timeZone)`:
    `"none" | "ideas" | "bought"`. "Bought" means bought on a local date
    (profile time zone) **after** the previous birthday, so a gift bought on
    the birthday itself counts for that day, and the tick clears the day
    after. Previous and next dates use the existing birthday maths (29 Feb
    on 28 Feb in other years).
  - `getPreviousBirthdayDate(person, today)` next to `getNextBirthdayDate`
    in `birthdays.ts`.
  - `getGiftIndicatorsByPerson(people, ideas, today, timeZone)` for lists.
  - Wording: `formatGiftIdeasLabel` ("Gift ideas · 3"), `formatIdeaCount`
    ("3 ideas"), `formatSavedToast` ("Saved to David's gift ideas"), the
    empty line, the accessibility labels ("Gift ideas saved", "Gift bought").
  - `splitGiftNote(text)`: the same title/note rule as the migration, used
    by the tests to check the SQL's behaviour.
- **`database.ts`:** `gift_ideas` types.
- **Tests:** validation; sort; the indicator across the birthday boundary
  (bought the day before, on and after the birthday), 29 Feb in leap and
  non-leap years, a time zone where the UTC date differs; counts; note split.

---

## Data loading

- **Web:** `lib/fetches/getGiftIdeas.ts` loads the user's ideas in the app
  layout (with people and circles) and passes them down. Server Actions
  `addGiftIdea`, `updateGiftIdea` (title, note, bought) and `deleteGiftIdea`,
  each keyed to the session user, then `revalidatePath`.
- **Mobile:** `DataProvider` loads ideas with people and circles and gains
  `addGiftIdea`, `updateGiftIdea`, `deleteGiftIdea`; lists refresh after each
  save, so indicators update everywhere at once.
- **Gift notes code** (`updateGiftNotes`, `GiftNotes` components) is removed;
  the column is no longer read or written by the new apps.

---

## Person page (PDF page 2), both apps

1. Header and identity unchanged.
2. **Compact countdown:** ink card (76pt, radius 22): "NEXT BIRTHDAY" and
   the date on the left, the coral day count with "DAYS" on the right;
   "Today" on the day. Replaces today's larger countdown.
3. **"GIFT IDEAS · {n}"** (or "GIFT IDEAS").
4. **Composer:** gift icon, "Add a gift idea…", ink + button. Return or +
   saves and clears, ready for the next.
5. **Idea cards:** bought circle (pale green with a green tick), title,
   "Note" or "Bought" tag; tapping the card opens the detail sheet. Sorted
   by the core rule.
6. **Empty:** the composer and "Ideas you save for {first name} will appear
   here." Nothing else.
7. Reminders and Delete unchanged (the delete message mentions gift ideas).

**Detail sheet:** mobile, a form sheet route `app/gift/[id].tsx`; web, the
existing dialog (side sheet on desktop, bottom sheet on phones). Title field,
growing "Note" field, the "Mark as bought" row ("Keeps it on the list,
ticked off" / "Bought", undo), "Delete idea" with a confirmation. Saves as
you go; Done closes.

## The + menu and quick capture (PDF pages 3 and 5)

- **Mobile `AddMenu`:**
  - dimmed overlay; the + turns into an ink ×;
  - coral Birthday piece (218 × 74, 4°) in front, cream Gift idea pill
    (204 × 64, −5°) behind, 6pt corner overlap, four confetti pieces;
  - `Animated` springs to the spec's timings (Birthday at 80ms, Gift idea
    40ms later, closing in 150ms); Reduce Motion fades in at the final angles;
  - menu semantics, items "Add a birthday" and "Add a gift idea", focus moves
    into the menu;
  - checked on the smallest supported iPhone (SE width) so no label is
    covered.
- **Web:** "+ Add" with a chevron opens the two pieces as a popover (2–3°
  angles); Enter opens, arrow keys move, Esc closes, focus returns to the
  button.
- **Quick capture:**
  - mobile routes `gift/pick` ("Gift idea for…", search, "COMING UP" by next
    birthday, "· {n} ideas") and `gift/new/[personId]` (person chip with
    "{n} days to go", auto-focused title, "+ Add a note", Save);
  - web: the same two steps in one dialog;
  - saved: the sheets close and the toast "Saved to {first name}'s gift
    ideas" with **View** opens their person page.
- **Toasts gain an optional action** (both apps) for View.
- Inside a circle, "+ Add people → New birthday" and the day sheet's "Add
  birthday" are unchanged.

## Across the app (PDF pages 4 and 6)

- **`GiftIndicator`** (both apps): a 28pt slot with a 17pt muted gift;
  "bought" adds the 13pt green tick ringed in the card colour. Nothing for
  "none".
- **Upcoming** (including search results), **the day sheet** and **Next up**
  (inside the existing row, between the name and the pill). The carousel is
  untouched: same swipe, dots, tap and height; your own birthday card never
  shows it.
- No counts outside the person page and the picker; no prompts anywhere.

## Add birthday form

The "Gift notes" box becomes an optional one-line **"Gift idea"** field
(both apps). If filled, the person's first idea is saved with them.

---

## Files

- **Database:** `supabase/migrations/20261218120000_gift_ideas.sql`,
  `supabase/rollback/…_rollback.sql`, `supabase/tests/gift_ideas.sql`,
  `supabase/tests/rls_isolation.sql`.
- **Core:** `giftIdeas.ts` (new), `birthdays.ts`, `database.ts`,
  `types.ts`, `validation/records.ts` (gift notes parsing removed); tests.
- **Web:** `lib/fetches/getGiftIdeas.ts`; `lib/actions/giftIdeas.ts`;
  `addPerson.ts`; `components/profile/*` (countdown, ideas, sheet);
  `components/gifts/*` (indicator, composer, card, detail, quick capture,
  icon); `birthdayForm/AddBirthdayButton.tsx` → `AddMenu`; `AddBirthday.tsx`;
  `UpcomingBirthdayRow.tsx`, `PickDay.tsx`, `NextUp.tsx`; `ui/Toast.tsx`;
  `app/(app)/layout.tsx`.
- **Mobile:** `data/DataProvider.tsx`; `app/person/[id].tsx`;
  `app/gift/[id].tsx`, `app/gift/pick.tsx`, `app/gift/new/[personId].tsx`;
  `components/gifts/*`; `navigation/FloatingTabBar.tsx` + `AddMenu`;
  `BirthdayForm.tsx`; `UpcomingBirthdayRow.tsx`, `app/day/[date].tsx`,
  `NextUp.tsx`; `ui/Toast.tsx`; `app/_layout.tsx` (routes).

No new dependencies.

## Order of work (one branch, separate commits)

1. Data and core (migration, rollback, tests; core and unit tests).
2. Person page and detail sheet.
3. The + menu and quick capture.
4. Indicators across the app; Add birthday field.
5. All checks, roadmap, PR with the migration steps and test steps.

## Tests

- **Core:** as above.
- **Web unit:** form parsing for ideas and the Add birthday field.
- **Database:** `gift_ideas.sql` and `rls_isolation.sql` (above); the
  migration's verify queries (every non-empty note copied; re-running adds
  nothing).
- **Manual, both apps:**
  - composer (several in a row), empty state;
  - bought from a card and from the sheet; editing title and note; an empty
    title restored; delete with confirmation;
  - + menu: overlap and angles, Reduce Motion, VoiceOver/keyboard, smallest
    screen; web "+ Add" with the keyboard;
  - quick capture: search, Back, Save, View;
  - indicators in Upcoming, the day sheet and Next up; swiping three people
    with none/ideas/bought, checking for layout shift;
  - the tick clearing after a birthday (by setting a birthday to yesterday);
  - existing gift notes shown as ideas.

## Risks and limits

- **Apply the migration before testing the preview;** the new apps read
  `gift_ideas` and the person page would show an error without it.
- **Old site between migration and deploy:** gift notes edited there aren't
  copied until the migration is re-run; the PR will say to re-run it after
  the production deploy.
- **Bought ideas accumulate** on the person page year after year (ticked, at
  the bottom). Automatically moving them is out of scope by the spec.
- **The gift notes column** stays until you approve dropping it.
