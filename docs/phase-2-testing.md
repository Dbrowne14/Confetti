# Confetti — Phase 2 setup and manual test checklist

## 1. Database (SQL Editor)

1. Run `supabase/checks/find_invalid_rows.sql`. It only reads.
   - **No rows:** go to step 2.
   - **Rows listed:** fix them in the app (or Table Editor), or send Claude the
     output. Don't run the migration until this returns nothing.
2. Run `supabase/migrations/20261210120000_people_circles_checks.sql`. It only
   adds checks, changes no rows, and stops without changes if any row breaks a
   rule.
3. Verify: the query lists every check on both tables. The 9 added here show
   `added_in_phase_2 = true`; any `false` rows are older checks from the
   original schema (e.g. `people_birth_month_check`) and can stay.

   ```sql
   select conrelid::regclass as table_name, conname,
          conname in (
            'people_first_name_length','people_surname_length','people_birth_month_range',
            'people_birth_year_range','people_birth_day_valid','people_gift_notes_length',
            'circles_name_length','circles_colour_hex','circles_description_length'
          ) as added_in_phase_2,
          pg_get_constraintdef(oid) as definition
   from pg_constraint
   where contype = 'c'
     and conrelid in ('public.people'::regclass, 'public.circles'::regclass)
   order by added_in_phase_2 desc, 1, 2;
   ```

The app works before the migration too. The migration makes the same rules
hold for any client, including the future mobile app.

## 2. Manual checklist

Test on a phone (Safari and/or Chrome) and a desktop browser, signed in.

**Dates**
- [ ] Add someone born **29 February** (no year). In a non-leap year they show
      on the calendar on **28 February**, and Next up/Upcoming/Profile count
      down to 28 Feb.
- [ ] Day 31 + April → "That date doesn’t exist…"; 29 Feb + 2023 → "…wasn’t a
      leap year…"; year 2030 → "…can’t be in the future"; year 1850 → error.
- [ ] A birthday with no year shows no "turns N"; with a year it shows the
      right age.
- [ ] Account → set time zone to one where it's already tomorrow (e.g.
      Pacific/Auckland in the evening UK time). Calendar's today ring, Next up
      and Upcoming move to that date. Set it back afterwards.
- [ ] Upcoming: a birthday later this week, in next month, shows under
      **This Week** (only testable near a month's end; also covered by tests).

**Birthdays**
- [ ] Add and Edit: Save shows "Saving…" with a spinner and the fields lock;
      double-tapping Save adds only one birthday.
- [ ] An error appears at the top of the form (visible without scrolling).
- [ ] Profile → **Delete** asks first; Cancel keeps them; Delete removes them
      and closes the profile.
- [ ] Profile → Gift notes: type → "Save notes" and "Discard" appear; Save →
      "Saved"; reopen the profile and the notes are there. Edit birthday no
      longer has a gift notes field; Add birthday still does.
- [ ] Escape on the delete confirmation closes only the confirmation, not the
      profile.

**Circles**
- [ ] New circle without choosing a colour → "Choose a colour." (no black circle).
- [ ] Duplicate name → "You already have a circle with this name."
- [ ] Save/Create show a spinner and can't be pressed twice.
- [ ] Delete circle asks first and says how many people move to
      Uncategorised; after deleting, those people are under Uncategorised with
      birthdays and notes intact.

**Empty and error states**
- [ ] A new account (no birthdays): Next up and Upcoming say "No birthdays
      yet…" with **Add a birthday**.
- [ ] A circle filter with nobody in it: "No one in this circle yet." and Add
      a birthday pre-selects that circle.
- [ ] `/does-not-exist` shows "Page not found" with a link to Calendar.

**Accessibility (desktop keyboard)**
- [ ] + Add birthday opens a modal with focus in First name; Tab stays inside;
      Escape closes it and focus returns to the button.
- [ ] Closing a circle drawer returns focus to the circle card.

**Regression**
- [ ] Log in/out, Account, change password still work.
- [ ] Account B still can't see account A's data.
