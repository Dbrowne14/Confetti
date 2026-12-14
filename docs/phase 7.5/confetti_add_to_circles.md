# Handoff: Confetti — Phase 7.6, Adding people to circles

## Overview
Today, the only way to put someone in a circle is to edit that person. Phase 7.6 lets you fill a circle from the circle itself, with two distinct options:
- **Add from your birthdays:** pick people already in Confetti from a tickable list.
- **New birthday:** create someone new, with the circle already selected.

It also adds swipe-to-remove from a circle, and a second step when creating a new circle.

**This builds on Phase 7.5.** It uses the circle screen (7.5 item 11), the five-colour circle palette (item 10) and the 7.5 tokens. Finish 7.5 first.

Build exactly what is listed here. Anything under **Not in this phase** stays as it is.

## Design reference
- **`Confetti Add People to Circles.pdf`**, supplied with this README, is an export of `Confetti Add People to Circles.dc.html` in the design project. It has 3 pages:
  1. Overview: the flow, decisions and ways in.
  2. Adding to a circle: phones 1–3, the empty circle, the choice sheet and the tickable list.
  3. After adding and the other ways in: phones 4–6, the toast with Undo and swipe to remove, New birthday with the circle preselected, and new circle step 1.
- The mockups are a **design reference, not production code**. Rebuild them with React Native components.
- **This README is the source of truth for values.** Where the reference and the README disagree, follow the README.
- Measurements are in pt (React Native dp). Tokens are as in Phase 7.5.

## The rule that drives everything
**Each person belongs to exactly one circle, or to none (Uncategorised).** The data model doesn't change. Adding a person to circle B when they're in circle A **moves** them from A to B. The UI must say so before it happens (see 3).

## Changes

### 1. "Add people" on the circle screen
- **Empty circle (0 people):**
  - Replace the list with a dashed-border card (1pt dashed `rgba(59,36,25,.25)`, radius 20, transparent background).
  - Title "No one in {circle} yet" (Newsreader 600 22).
  - Line "Add people already in Confetti, or someone new." (Figtree 14, muted).
  - Ink pill button "+ Add people" (height 52, radius 26, Figtree 700 16, cream text).
- **Circle with people:**
  - Next to the "PEOPLE" section label, on the right, a coral text button "+ Add people" (Figtree 700 14, 44pt tall touch target).
  - The people list follows: standard cards in date order, as in 7.5.
- **Circles tab:** tapping an empty circle's card ("No one yet") opens the circle screen as usual. Its empty state is the call to action.

### 2. Choice sheet
- "Add people" opens a bottom sheet over the circle screen:
  - Page dimmed behind it (`rgba(30,18,12,.45)`).
  - Sheet background card colour, top radius 32, grab handle.
  - Swipe down or tap outside to dismiss.
- **Contents:**
  - Title "Add people to {circle}" (Newsreader 600 26).
  - Subtitle "Each person belongs to one circle." (Figtree 14, muted).
- **Two option rows** (min height 76, radius 20, raised background, 1pt line border, 44pt icon tile, chevron):
  - **"Add from your birthdays"**, sub "Pick people already in Confetti". Icon: a person with a tick, on a neutral tile. Opens the tickable list (3).
  - **"New birthday"**, sub "Someone who isn't in Confetti yet". Icon: a + on a coral tile. Opens Add birthday with this circle preselected (5).
- A "Cancel" text button underneath.
- **Copy rule:** never use the word "contacts" here. It's reserved for a possible future phone-contacts import.

### 3. Tickable list ("Add from your birthdays")
- **Container:** a full-height modal sheet: card background, top radius 24, 54pt gap above for the status bar.
- **Header row (56):**
  - Coral "Cancel" on the left.
  - Centred title "Add to {circle}" (Figtree 700 16).
- **Search field** (44, radius 22, raised background, 1pt line border):
  - Placeholder "Search your birthdays".
  - Filters by first name and surname: case-insensitive substring, as you type.
- **Sections, in this order:**
  1. **"UNCATEGORISED · {n}"** first.
  2. **Other circles,** one section each, in the order they appear on the Circles tab, labelled "{circle} · {n}".
  3. **People already in this circle:** in a final section "ALREADY IN {CIRCLE}". Their checkbox is ticked and disabled (sand `#D9CEBF`). It isn't an action; it just makes the list complete.
  - Sections use the 7.5 section-label style. Within a section, sort by next birthday date.
- **Row** (min height 60, 1pt bottom divider):
  - 40pt date disc: the circle colour, or the Uncategorised tint `#E8DBC6` with ink text.
  - Name (Figtree 700 15.5).
  - Sub "{d Mon}" for Uncategorised, "{d Mon} · {circle}" for others.
  - 24pt checkbox on the right: radius 7, 1.5pt border at 40% ink; when ticked, ink fill with a cream tick.
  - The whole row toggles; it's one accessible element, with an `accessibilityState` of `checked`.
- **Moving:**
  - When a person from another circle is ticked, show "Moves from {their circle}" under their sub, in Figtree 700 12, `#C0492F`.
- **Sticky footer:** a fade from transparent to card colour, then the button.
  - **Summary line:** if one or more ticked people will move, show a line above the button (Figtree 500 13, centred):
    - one person: "{Name} will move from {circle} to {this circle}"
    - several: "{n} people will move to {this circle}"
  - **Button:** an ink pill (height 52), labelled "Add {n} people", or "Add 1 person". It's disabled at 0, with the label "Add people".
- **On confirm:**
  - Update every ticked person's circle in **one batch write**.
  - Close the sheet and show the toast (4).

### 4. Result: toast and Undo
- **Toast** after adding, at the top under the status bar:
  - Ink pill (height 44, radius 22) with a green dot `#8FC18A`, reading "{n} people added to {circle}" (or "1 person added…").
  - An "Undo" button inside it.
  - It stays visible for 5 seconds.
- **Undo** restores every affected person's previous circle, including people who were moved from another circle, again as one batch.
- The circle screen updates immediately: count, "next birthday in …", and the list.
- **Calendar:** markers and fills follow the new circles straight away (7.5 marker rules).

### 5. New birthday with the circle preselected
- Open the normal Add birthday form.
- Set the Circle chip to this circle.
- On Save, return to the circle screen with the new person in the list, and show a toast "{Name} added to {circle}". No Undo is needed; delete the person instead.
- The global + button is **unchanged**: it always opens New birthday with no circle selected.

### 6. Swipe to remove from a circle
- On the circle screen, swipe a person's card left to reveal a "Remove" action:
  - Danger `#B23E26` background, cream Figtree 700 14, radius 20, about 96pt wide.
  - A full swipe, or tapping Remove, removes them.
- **Removing** sets the person to Uncategorised. It never deletes them.
- Toast: "{Name} removed from {circle}", with Undo.
- **Accessibility:** also offer "Remove from {circle}" as an `accessibilityActions` entry on the card, so the action isn't swipe-only.

### 7. New circle: a second step
- Creating a circle becomes two steps, in a full-height sheet with "Cancel" on the left of the header and "New circle" as the title:
  - **Step 1 of 2, "Name and colour":**
    - Name field.
    - The five palette swatches: 48pt each; the selected one gets a 3pt page-colour gap and a 2pt ink ring.
    - Button "Next: add people".
  - **Step 2 of 2:** the tickable list (3), titled "Add to {name}", with a "Skip for now" text button under the footer button. Either way, the circle is created and its screen opens.
- **Shared colours:** if the chosen colour is already used by other circles, show "{Colour} is also used by {circle}" (or "by {n} circles") under the swatches (Figtree 13, muted). Allowed, just stated.

## Acceptance checklist
- [ ] An empty circle shows the dashed empty state with "+ Add people"; a circle with people shows "+ Add people" by the PEOPLE label.
- [ ] "Add people" opens the choice sheet with exactly two options, and the word "contacts" appears nowhere.
- [ ] The tickable list: search works; Uncategorised comes first; people from other circles show "Moves from…"; the footer summarises moves; the button counts.
- [ ] Confirming moves everyone in one batch; the toast's Undo fully restores the previous circles.
- [ ] New birthday opens with the circle preselected and returns to the circle screen.
- [ ] Swipe-to-remove sends a person to Uncategorised (never deletes), with Undo and an accessibility action.
- [ ] New circle has step 2 (the list) with "Skip for now", and warns when a colour is shared.
- [ ] The + button still opens New birthday with no circle.
- [ ] Calendar markers update immediately after any move.

## Not in this phase
- **A person in several circles:** the model stays one circle per person.
- **Importing from phone contacts:** possibly a third option in the choice sheet later. Don't add a placeholder.
- **More than five circle colours:** a sixth circle repeats a colour (with the note in 7). Expanding the palette is a later design decision.