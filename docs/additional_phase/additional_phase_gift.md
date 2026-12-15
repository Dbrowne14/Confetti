# Confetti — Additional phase: Gift ideas

You are working in the Confetti monorepo (pnpm): the Next.js web app, the Expo app, the shared `@confetti/core` package and the Supabase database.

This additional phase replaces the single "Gift notes" text field with **Gift ideas**: a quick, personal list of specific gift ideas for each person, which you can capture from anywhere and see again where you already look.

The design is agreed. The visual reference is **`Confetti Gift Ideas.pdf`**, supplied with this prompt (6 pages):
1. Overview
2. Person page and detail sheet
3. The + menu and quick capture
4. Across the app
5. The + menu up close
6. Next up with several birthdays

Where the PDF and this document disagree, **this document wins**.

---

## How to work

**Review and plan first. Do not write code until I approve the plan.**

1. **Review the current implementation:**
   - how gift notes are stored and edited today
   - the person screen on web and mobile
   - the global + button and the web "+ Add birthday" button
   - Upcoming, the Next Up carousel (including how it handles several birthdays on one day), and the calendar day sheet
   - birthday date maths in `@confetti/core`
   - the RLS policies on people and anything linked to them
2. **Present a plan** covering:
   - the files you'll change
   - the migration (as SQL) and its RLS policies
   - how existing gift notes are moved over
   - your test plan
   - anything here that conflicts with the current code
3. **After approval, build in this order:**
   1. data and core
   2. the person page and detail sheet
   3. the + menu and quick capture
   4. the indicators across the app

**Ground rules:**
- Mobile-first, always. Web and mobile must match.
- Shared logic lives in `@confetti/core`.
- Use pnpm only.
- No new dependencies unless you justify them in the plan.
- Preserve all existing behaviour, especially the Next Up carousel, the calendar markers (Phase 7.5) and reminders.
- Keep existing typography, tokens and components.

---

## Scope boundaries

**In scope:** a list of gift ideas per person; a one-line composer; idea cards; an optional detail sheet (note, mark as bought, delete); quick capture from the global + menu; a quiet indicator in Upcoming, the day sheet and Next Up.

**Not in this phase:** do not build these and do not leave placeholders.
- "Things they love" or interests
- links or URLs
- prices or budgets
- gift history or "Given before"
- automatically moving bought ideas anywhere
- a Gifts tab or any new navigation
- prompts for people without ideas
- reminder or notification changes
- AI suggestions, products or affiliate links
- share extensions

---

## 1 · Data

- **New table `gift_ideas`:**
  - `id uuid` primary key
  - `user_id uuid` (the owner)
  - `person_id uuid` (references the existing birthday or person record, `on delete cascade`)
  - `title text not null`: trimmed, 1–120 characters
  - `note text`: nullable, up to 2,000 characters
  - `bought_at timestamptz`: nullable; set means bought
  - `created_at` and `updated_at`
- **Index** on `(user_id, person_id)`.
- **RLS:** the owner can select, insert, update and delete only their own rows. `person_id` must belong to the same user; enforce this in the policy or a check, and say which in the plan.
- **Migration of existing gift notes:**
  - Do it in a way that can be re-run safely, and include a rollback.
  - For each person with a non-empty note, create one gift idea:
    - `title` = the note's first non-empty line, trimmed to 120 characters
    - `note` = the full original text
  - Keep the old column until the release is verified, then propose dropping it in a later change. **Nothing may be lost.**
- **Core** (`@confetti/core`):
  - Types for a gift idea.
  - Validation: a title is required; nothing else is.
  - Sort order: **not bought first, newest first; then bought, most recently bought first.**
  - `getGiftIndicator(ideas, nextBirthdayDate, previousBirthdayDate)` returns `"none" | "ideas" | "bought"`:
    - `bought` when any idea has `bought_at` after the **previous** birthday occurrence, using the same occurrence rules and profile time zone as everything else, including 29 Feb.
    - `ideas` when at least one idea exists but none was bought since the previous birthday.
    - `none` when there are no ideas.
    - Effect: the bought tick clears once a birthday passes, while the idea stays ticked on the person page.

## 2 · Person page (PDF page 2)

Order from top to bottom:
1. **Header (unchanged):** back button, Edit.
2. **Identity (unchanged):** date disc (56pt), name in Newsreader 600 30, "{circle} · turns {age}".
3. **Compact countdown** (new size, same content as today's countdown card):
   - Ink card, height 76, radius 22, 16pt below the identity row.
   - Left: label "NEXT BIRTHDAY" (Figtree 700 10.5, uppercase, 72% cream), then the date in Newsreader 600 21.
   - Right: the number of days in coral Newsreader 600 42, with "DAYS" beside it.
   - **The birthday comes first. Don't remove or shrink this further.**
4. **"GIFT IDEAS · {n}" section label** (just "GIFT IDEAS" when there are none).
5. **Composer:**
   - Height 52, radius 26, raised background, 1.5pt border at 20% ink.
   - Gift icon, placeholder "Add a gift idea…", and a 40pt ink circle button with a +.
   - Typing and pressing return, or tapping the button, saves the idea and clears the field, ready for the next one.
6. **Idea cards:**
   - Raised background, radius 18, 1pt border, padding 13/14, 8pt apart.
   - **Left:** a 22pt circle that toggles bought; once bought it fills pale green `#DCEBD8` with a green tick `#3D7A3A`.
   - **Title:** Figtree 700 15.
   - **Under the title:** a small "Note" tag (neutral pill, note icon) when there's a note. A bought idea shows a green "Bought" tag instead.
   - Tapping the card body opens the detail sheet.
   - Bought ideas sink to the end of the list (the core sort).
7. **Empty state:** just the composer and the line "Ideas you save for {first name} will appear here." (Figtree 13.5, muted). No illustration and no other prompt.
8. **Reminders and Delete:** unchanged, below the ideas.

**Detail sheet:**
- A bottom sheet over the person page, with a grab handle and a header with "Close" and "Done".
- **Title:** an editable field (Newsreader 600 20, ink border).
- **"NOTE":** a multi-line field, optional, growing with its content.
- **"Mark as bought" row:** a circle toggle with the subtitle "Keeps it on the list, ticked off". When bought, the same row reads "Bought" and offers to undo.
- **"Delete idea":** a danger-red text button. Confirm before deleting, or show a toast with Undo; recommend one in the plan.
- **Saving:** Done or swiping down saves. An empty title is not allowed: restore the previous title.

**Web:** the same structure on the person page: the composer above a list of cards, and the details in a side sheet or modal.

## 3 · The + menu and quick capture (PDF pages 3 and 5)

**Mobile: the global + opens a menu instead of going straight to Add birthday.** This replaces the Phase 7.6 rule that + always means New birthday.

- **Overlay:** dim the screen behind it (`rgba(30,18,12,.32)`). The + turns into an ink × while open. Tapping outside, swiping down or tapping × closes it.
- **Birthday** (primary, in front, above):
  - Coral `#F5866B` rounded square, radius 20, 218 × 74pt, tilted **4°**.
  - A 48pt ink tile (radius 14) with a cake icon in cream and a coral flame. Two tiny confetti pieces (amber bar, navy dot) at the tile's top-right corner.
  - Title "Birthday" (Figtree 700 16); supporting text "Add someone new" (Figtree 500 12.5, sentence case).
  - A small ink squiggle at 55% opacity along its lower edge.
- **Gift idea** (secondary, behind, below):
  - Cream `#FFFDF9` pill, 204 × 64pt, tilted **−5°**, with a 1pt border.
  - A 42pt ink circle with a gift icon in cream and a small coral spark.
  - Title "Gift idea"; supporting text "Save an idea for someone".
  - Two small pieces (sky bar, amber dot) at its lower edge.
- **Composition:** right-aligned above the +, Birthday overlapping Gift idea by **about 6pt at the right-hand corner only**, inside empty padding. No label or icon may be covered. Check on the smallest supported screen.
- **Confetti:** four small pieces (amber, navy, sage, rose) scattered above Birthday.
- **Motion:** about 220ms in total.
  - 0ms: tap.
  - 80ms: the + rotates to × and Birthday springs from the + (scale 0.85 → 1, settling at its angle).
  - 120ms: Gift idea follows, 40ms later.
  - The confetti drifts about 8pt and fades.
  - Closing reverses in 150ms.
  - With Reduce Motion, just fade in at the final angles.
- **Accessibility:**
  - Menu button semantics; two menu items labelled "Add a birthday" and "Add a gift idea".
  - The whole piece is the tap target.
  - Focus moves into the menu when it opens.
- **Web:**
  - The coral top-bar button becomes **"+ Add"** with a small chevron.
  - It opens the same two pieces as a popover under the button, with angles softened to about 2–3°.
  - Enter opens it, the arrow keys move between options, and Esc closes it.

**Quick capture: tap + → Gift idea → choose a person → type the idea → Save.**
1. **Choose a person:** a sheet titled "Gift idea for…", with "Cancel".
   - A search field ("Search people") filters by first name and surname.
   - Under "COMING UP", people are sorted by next birthday. Each row shows the date disc, name and "{d Mon} · {circle}", plus " · {n} ideas" when they have any.
2. **Type the idea:** a sheet with "Back", which returns to the person list.
   - The chosen person is shown as a chip with "{n} days to go".
   - An auto-focused field for the title.
   - An optional "+ Add a note" control that reveals a note field.
   - An ink "Save" button. Return also saves. Only the title is required.
3. **Saved:** close the sheets and show the toast "Saved to {first name}'s gift ideas" with "View", which opens their person page.
   - Indicators update immediately everywhere.

## 4 · Across the app (PDF pages 4 and 6)

Use `getGiftIndicator` everywhere. **Show nothing for `"none"`.**

- **Icon slot:** 28 × 28pt, holding a 17pt muted gift icon in `#6B4E3E`.
  - **`ideas`:** the plain gift. Accessibility label "Gift ideas saved".
  - **`bought`:** the same gift with a 13pt green `#3D7A3A` circle and a white tick at its lower right, ringed with 2pt in the card colour. Label "Gift bought".
  - Counts never appear outside the person page and the person picker.
- **Upcoming:** the icon slot sits between the name block and the countdown pill. Rows without ideas are unchanged.
- **Calendar day sheet:** the same slot at the right of each person's row.
- **Next Up carousel:**
  - **Keep the existing carousel exactly as it is:** horizontal swipe between people with a birthday on the same day, the navigation dots beside the "NEXT UP" label, tapping the card to open the person, and the "today" and countdown pills.
  - Place the icon slot **inside the existing single row**, between the name and the pill, for whoever is currently showing.
  - **No footer and no height change.** The card height must stay the same across slides so there is no layout shift while swiping.
  - With no ideas, the row looks exactly as it does today.
- **No prompts:** never show "add an idea" or similar for people without ideas, anywhere.

## Testing

- **Core unit tests:**
  - validation
  - sort order
  - `getGiftIndicator` across the birthday boundary, with leap days and with time zones
- **Database:**
  - RLS blocks other users
  - `person_id` must belong to the owner
  - cascade delete when a person is deleted
  - the migration moves every non-empty gift note, re-running is safe, and the rollback works
- **UI on both apps:**
  - the composer (including adding several in a row)
  - the empty state
  - toggling bought from a card and from the sheet
  - deleting
  - the + menu: overlap, angles, Reduce Motion, screen readers, the smallest screen
  - quick capture: search, Back, Save, the toast's View
  - indicators in Upcoming, the day sheet and Next Up, swiping between three people with different states and checking for layout shift
  - web: "+ Add" with the keyboard

## Acceptance checklist
- [ ] Every existing gift note appears as a gift idea; nothing is lost.
- [ ] The person page shows the compact countdown, then Gift ideas with the composer and cards.
- [ ] The detail sheet edits the title and note, marks as bought, and deletes. There are no links or prices.
- [ ] + opens the confetti-piece menu: Birthday coral in front and above, Gift idea cream behind, a slight corner overlap, around 220ms. On web the button reads "+ Add".
- [ ] Quick capture takes four steps and needs only a title.
- [ ] Upcoming, the day sheet and Next Up show the ideas/bought icon only where ideas exist, and the Next Up carousel works exactly as before with no layout shift.
- [ ] No prompts, no counts outside the person page and picker, and no reminder changes.