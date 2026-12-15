# Confetti — Phase 7.7: Ten circle colours, and your own birthday

You are working in the Confetti monorepo (pnpm): the Next.js web app, the Expo app, the shared `@confetti/core` package and the Supabase database.

Phase 7.7 has two independent enhancements:
1. **Ten circle colours, each usable by only one circle per user**
2. **The user's own birthday, with its own visual treatment**

The design is agreed. The visual reference is **`Confetti Colours and Your Birthday.pdf`**, supplied with this prompt (7 pages). Where it and this document disagree, **this document wins**.

---

## How to work

**Review and plan first. Do not write code until I approve the plan.**

1. **Review** the current implementation:
   - Circles: the schema, how colour is stored, the create/edit/delete flows on web and mobile, and the colour picker.
   - Profiles: the schema and the existing profile/account settings screens.
   - `@confetti/core`: birthday date maths (next occurrence, leap days, age, "today" by time zone), and any palette or colour constants.
   - Calendar, Upcoming and the Next Up carousel on both apps, and how reminders are scheduled.
   - Every RLS policy on `circles` and `profiles`.
2. **Present a plan** covering:
   - the files you'll change
   - the migrations (as SQL) and their RLS impact
   - your test plan
   - how existing data is handled
   - anything in this document that conflicts with what the code actually does
3. **After approval, build the two parts separately.** Use separate branches or commits. Finish and test Part 1 before starting Part 2.

**Ground rules:**
- Mobile-first, always.
- Web and mobile must match.
- Shared logic and constants live in `@confetti/core`. Don't duplicate them in either app.
- Use pnpm only.
- No new dependencies unless you justify them in the plan. Prefer what's already installed (`react-native-svg`, Reanimated or `Animated`, `expo-linear-gradient` and so on).
- Preserve all existing behaviour. Don't refactor beyond what these features need.
- Keep the existing typography, tokens and Phase 7.5 calendar marker rules.

---

## Part 1 · Ten circle colours, unique per user

### Palette: define once in `@confetti/core`
Store a circle's colour as a **stable key**, not a hex value, so the palette can be retuned later without a data migration. If the current schema stores hex, propose the migration in your plan.

| Key | Name | Colour | Day tint | Disc text |
|---|---|---|---|---|
| `red` | Red | `#C0492F` | `#EDC3B8` | cream `#FFFDF9` |
| `amber` | Amber | `#E0A33C` | `#F2D8A6` | ink `#3B2419` |
| `olive` | Olive | `#8F8A35` | `#DEDBB8` | ink |
| `sage` | Sage | `#6E9E6A` | `#CDE0C9` | ink |
| `teal` | Teal | `#2A7B78` | `#BEDAD6` | cream |
| `sky` | Sky | `#79ADD6` | `#D3E4F2` | ink |
| `navy` | Navy | `#2E4A6B` | `#C3CEDC` | cream |
| `lavender` | Lavender | `#BFA8E8` | `#DDD0F3` | ink |
| `plum` | Plum | `#7B3D6B` | `#DEC3D6` | cream |
| `rose` | Rose | `#E68FAB` | `#F7D3DE` | ink |

- Keep this order everywhere the palette is shown.
- Coral `#F5866B` is **not** a circle colour. It stays the action colour and is reserved for the user's own birthday (Part 2).
- **Export from core:**
  - the palette, as an ordered array
  - a `CircleColourKey` type
  - `isCircleColourKey(value)`
  - `getAvailableColours(circles, editingCircleId?)`, which returns each colour with a status of `available`, `current` or `taken` and, for taken colours, the name of the circle using it
  - a validation helper the create/update paths call before writing

### Uniqueness, enforced in three places
1. **The UI** shows taken colours as unavailable.
2. **The app's create/update code** validates with the core helper before writing.
3. **The database** rejects duplicates regardless of the client:
   - a check constraint limiting colour to the ten keys, for valid rows
   - a unique index on `(user_id, colour)`
   - map the unique-violation error (Postgres `23505`) to the message "{Colour} is already used by {circle}"
   - handle the race where two devices save at the same moment: the database wins, and the UI refreshes its availability

Editing a circle without changing its colour must still save. Changing a circle's colour or deleting the circle frees the old colour immediately.

### Existing data: never silently change a colour
Some users already have two circles on one colour, or colours outside the new palette (for example, black or maroon from testing). Proposed approach (confirm in your plan):
- Add `needs_colour boolean not null default false` to `circles`.
- **Migration:**
  - Map existing hex values that exactly match a palette colour to its key.
  - Within each user's group of duplicates, the **oldest** circle keeps the colour. Set `needs_colour = true` on the others.
  - Set `needs_colour = true` on any circle whose colour isn't in the palette, and keep its original value so it still renders as it does today.
- Make the unique index **partial**: `where needs_colour = false`. Make the palette check apply only to rows where `needs_colour = false`.
- Saving a valid palette colour clears `needs_colour`.
- Write the migration so it's safe to re-run, and include a rollback.
- **UI:**
  - On the Circles tab, show a card for each affected circle (see page 3 of the PDF), for example "Two circles share Lavender · Test For Web and Uni look the same on your calendar. Pick a new colour for one." with the button "Choose a colour for {circle}".
  - Nothing changes until the user picks.

### Colour picker (web and mobile)
- **Layout:** 5 × 2 grid of 46pt swatches, each with its colour name underneath. A counter in the corner of the section reads "{n} of 10 free".
- **Available:** full colour.
- **Selected:** a 3pt page-colour gap, then a 2pt ink ring. The label underneath reads "Selected".
- **Current** (editing): same ring, label "Current". Always selectable.
- **Taken:**
  - 32% opacity, with a 2pt ink diagonal line through the swatch.
  - Small label with the owning circle's name.
  - `aria-disabled` / `accessibilityState.disabled`.
  - Tapping it shows an inline hint (neutral background `#EFE6D8`, radius 14): "{Colour} is used by {circle}. Each circle has its own colour, so the calendar stays easy to read."

### When all ten are used (default decision, please confirm)
Don't add a separate circle limit. When no colours are free, the "New circle" entry shows a dashed card: "All 10 colours are in use · To make a new circle, free a colour by changing or deleting one." Creating a circle is blocked until a colour is free, and the database rule backs this up.

### Calendar
No rule changes. The Phase 7.5 marker rules apply, using the new tints and colours. Date discs use the "Disc text" column above.

---

## Part 2 · The user's own birthday

### Data
- Add the birthday to the user's **profile** row, not as a person, circle member or birthday record:
  - `birthday_month smallint` (1–12)
  - `birthday_day smallint` (1–31)
  - `birthday_year smallint`, nullable
  - `show_age boolean not null default true`
- **Constraints:**
  - month and day are both set, or both null
  - the day must be valid for the month, with **29 February always allowed**
  - the year is plausible: from 1900 to the current year
- **RLS:** confirm the existing profile policies limit reading and updating to the owner, and that nothing (shared views, other queries) exposes these fields to anyone else. Include the policy check in your plan.
- **Core:** reuse the same date functions as other birthdays: next occurrence, 29 Feb celebrated on 28 Feb in non-leap years, age, and "today" in the profile time zone. Add a thin helper such as `getOwnBirthday(profile, now, tz)` that returns `{ date, daysUntil, isToday, turning? }`.

### Visual direction: "The burst" (agreed)
The user's birthday borrows the Confetti logo mark: the ink square with four confetti pieces breaking out of its top-right corner. Coral is used only for the user's own birthday.

**Calendar day** (pages 5–6 of the PDF):
- The day shape is filled with ink `#3B2419`. The number is cream `#FBF7F0`, Figtree 800.
- Four confetti pieces break out of the top-right corner, drawn in the cell's coordinates (the 38pt square sits at x 4–42, y 4–42 of the 46pt cell). Pieces sit in the row gap above the square and in its right-hand margin, may overflow the cell slightly, and must not cover neighbouring numbers:
  - coral rectangle: 9 × 3.8, radius 1.4, at x 37 y −4, rotated −32°
  - amber triangle: `M29.5 -5.5 35.5 -4 31.2 .2z`
  - navy dot: r 2.4 at (46.6, 10)
  - sage squiggle: `M43.6 21.5c1.2-1.5 2.4 1.5 3.6 0s2.4 1.5 3.6 0`, stroke 2, round caps
- **Combining with other markers:**
  - If other people share the day, the ink square replaces their fill, and their white-ringed dots or count bubble still sit on its bottom edge.
  - The today (solid) and selected (dashed) outlines still apply around it.
  - The user's birthday is **not** counted in the dots or the count bubble.
- **Accessibility label:** for example "19 December, your birthday".

**Next Up carousel:**
- Within **30 days** (default, please confirm), the user's birthday is the **first** card:
  - raised background `#FFFDF9`, 1.5pt coral border
  - a 48pt circle in light coral `#FDE7DF` with the 30pt logo mark inside, instead of a date disc
  - title "Your birthday"
  - subtitle "{Weekday d Mon} · turning {age}", with the age only when a year is set and `show_age` is on
  - coral countdown pill
- **On the day,** the card becomes a greeting with the section label "TODAY":
  - raised background, coral border, the logo mark, and the date label in coral uppercase
  - "Happy birthday, {first name}" in Newsreader 600, 32pt. With no name, just "Happy birthday".
  - "{age} today. Enjoy every bit of it." The age is omitted if unknown or hidden.
  - scattered confetti pieces in the palette colours in the top-right of the card
  - other people's birthdays today follow as usual

**Upcoming:**
- The user's row sits in date order but stands out:
  - light coral background `#FDE7DF`, coral-tinted border
  - the logo mark on a raised circle instead of a date disc
  - "Your birthday" and "{Weekday d Mon} · turning {age}"
  - coral countdown pill
- It isn't a person: tapping it opens the birthday settings sheet, not a profile.
- It is excluded from circles and search.

**Profile and settings:**
- **Profile group in Account:** a "Birthday" row showing a 16pt logo mark and "19 December". When unset, the row shows "Add yours" in coral.
- **The row opens a sheet:**
  - title "Your birthday" with the logo mark
  - "Confetti will make it feel a little special. Only you can see it."
  - month chips, then day chips, with invalid days disabled and 29 Feb allowed
  - "Year (optional)" field
  - "Show my age" toggle, with the subtitle "“Turning 34” on your day"
  - "Remove" (outlined in danger red) and "Save" (ink) buttons
- Removing clears all four fields. There's no other side effect.

**On the day:**
- **Burst animation:** the first time the app is opened that day, the confetti pieces burst outward from the user's calendar day and the greeting card (about 800ms, ease-out), then settle into position.
  - It runs once per day per device. Store the last-shown date locally.
  - With Reduce Motion on, show the pieces still.
  - Use what's already installed for animation.
- **Header logo:** shows its pieces even at small sizes, for that day only.
- **Notification** (default on, please confirm):
  - one notification at the user's usual reminder time: "Happy birthday, {first name}" / "{age} today."
  - if others share the day, the second line names them instead
  - no week-before or day-before reminders for the user's own birthday
- **The next day,** everything returns to normal. No belated messages. No sound and no full-screen effects, ever.

### Default product decisions (please confirm)
1. Next Up shows the user's birthday first only within 30 days.
2. One on-the-day notification, on by default; no advance reminders for the user's own birthday.
3. Age is shown only when a year is set and "Show my age" is on (default on).
4. The user's birthday is excluded from dot counts, circles and search.
5. When all ten colours are used, new circles are blocked (no separate hard limit).
6. Existing duplicates and off-palette colours are flagged with `needs_colour` and resolved by the user, never changed automatically.

---

## Testing

**`@confetti/core` unit tests:**
- palette and validation
- `getAvailableColours`: available, current and taken; editing; all ten used
- own-birthday calculations: leap day, year boundary, time zone, with and without age

**Migration tests:**
- a user with duplicates
- off-palette colours
- re-running the migration
- the rollback

**Database checks:**
- inserting a duplicate is rejected
- editing without changing the colour succeeds
- deleting frees the colour
- RLS stops one user reading another's birthday

**UI checks on both apps:**
- picker states
- clash cards
- the birthday cell alongside other birthdays, today and selected
- Next Up within and beyond 30 days
- the greeting on the day
- Reduce Motion
- removing the birthday

## Not in this phase
- More than ten colours
- Sharing your birthday with other users
- Gold, star or ambient avatar-ring variants. Only direction A, "The burst", is built.
- Dark mod