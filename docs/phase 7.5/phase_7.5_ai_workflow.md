# Handoff: Confetti — Phase 7.5, Mobile UI polish

## Overview
Phase 7.5 is a polish pass on the Expo / React Native app, based on a design review of the development build (10 Dec 2026). It changes the tab bar, headers, the Calendar grid's birthday markers, circle colours, the status bar, the logo mark and some small logic. It also removes the circle filter and adds a circle screen and search.

Everything in this pack is agreed. Build exactly what is listed here. Anything under **Not in this phase** stays as it is.

## Design reference
- **`Confetti Mobile Rework.pdf`**, supplied with this README, is the visual reference for every item below. It is an export of `Confetti Mobile Rework.dc.html` in the design project. Its pages are:
  1. Overview: what's agreed, what's not in this phase.
  2. Calendar and Upcoming: Calendar, Upcoming, and Upcoming scrolled.
  3. Calendar markers: the final calendar at actual size, circle tints, and all 14 day states.
  4. Marker rules: design decisions and the build rule.
  5. Instead of a filter: circle screen, search, and Remembering. **Remembering is roadmap only.**
  6. Logo mark.
- If the HTML is supplied instead, open it in a browser with `support.js` and `doc-page.js` beside it.
- **This README is the source of truth for values.** Where the reference and the README disagree, follow the README.
- The HTML is a **design reference, not production code**. Rebuild it with React Native components. Don't ship the HTML.
- All measurements are in points (pt), which map 1:1 to React Native dp.

## Fidelity
**High fidelity** for colours, sizes, spacing and the marker rules. Copy shown in quotes is final.

## Design tokens
**Colours**
| Token | Hex | Use |
|---|---|---|
| ink | `#3B2419` | Text, outlines, today/selected marks, logo square |
| page | `#F5EEE2` | Screen background, status-bar fill |
| card | `#FBF7F0` | Cards, calendar card |
| raised | `#FFFDF9` | Selected tab pill, dot rings, count bubble |
| muted | `#6B4E3E` | Secondary text, unselected tab labels, section labels |
| out-of-month | `#7D6858` | Day numbers outside the current month |
| coral | `#F5866B` | + button, "in 1 day" pill, logo piece |
| neutral fill | `#EFE6D8` | Mixed or Uncategorised birthday day |
| tab bar | `rgba(230,218,201,0.94)` | Tab bar background |
| line | `rgba(59,36,25,0.10)` | Card and tab bar borders |

**Circle palette.** These are the only five circle colours. Each has a tint used for day fills.
| Circle colour | Hex | Tint (day fill) |
|---|---|---|
| Red | `#C0492F` | `#EDC3B8` |
| Navy | `#2E4A6B` | `#C3CEDC` |
| Sage | `#6E9E6A` | `#CDE0C9` |
| Amber | `#E0A33C` | `#F2D8A6` |
| Lavender | `#BFA8E8` | `#DDD0F3` |
| Uncategorised (dot only) | `#A88C6E` | n/a: always neutral fill |

**Type** (unchanged families): Newsreader 600 for the wordmark (30), page titles (36) and month titles (26). Figtree for everything else. Section labels are Figtree 700, 11pt, uppercase, 0.14em tracking, in muted.

## Changes

### 1. Tab bar: inverted colours and roomier tabs
- **Bar:**
  - Background: the tab bar token, with a 1pt line border and a soft shadow (`0 12 28 -12 rgba(59,36,25,.35)`).
  - Size: height 68, radius 34, inner padding 6, gap 2 between tabs.
  - Position: 12 from the left, 30 above the bottom safe edge.
- **Tabs:**
  - Each tab sizes to its label: `flex: 1 1 auto` with 10pt horizontal padding, not equal widths.
  - Icon 22, 4pt gap to the label, label Figtree 600 11pt.
- **Selected tab:**
  - A raised (`#FFFDF9`) pill with radius 22 (a rounded rectangle, not a stadium) and shadow `0 2 6 rgba(59,36,25,.14)`.
  - Icon and label in ink. The selected icon is filled.
- **Unselected tabs:** muted icon and label.
- **+ button:** a 60pt coral circle with an ink +, 12 from the right, vertically centred on the bar.

### 2. Blur behind the tab bar
- Behind the bar, add a 170pt-tall strip at the bottom of each tab screen, using `expo-blur` `BlurView` (intensity about 14).
- Mask it with a vertical linear gradient (transparent at the top, opaque from 55% down) so the blur fades in rather than starting at a hard edge. Use `@react-native-masked-view/masked-view` + `expo-linear-gradient`.
- Lay a page-colour gradient over the blur, from 0 to 75% opacity, so the blur stays warm and not grey.
- Android: set `experimentalBlurMethod="dimezisBlurView"`, and test on a real device.
- **Every scroll view on a tab screen** needs `contentInset` / `paddingBottom` = tab bar height + bottom safe area + 16, so the last card scrolls fully clear of the bar.

### 3. Status-bar fill
- On every screen, put a view of height `insets.top` in the page colour at the top of the screen, positioned absolutely above the scroll content, with `zIndex` above it.
- Directly under it, add a 16pt `LinearGradient` from page colour to transparent, with `pointerEvents="none"`.
- Result: content scrolls under the time, signal and battery icons instead of colliding with them. See "Upcoming, scrolled" in the reference.

### 4. Headers
- **Calendar (home):**
  - Remove the tagline ("Every birthday that matters, sorted your way.").
  - Header is one 56pt row: logo mark + "Confetti" wordmark on the left, DT avatar (40pt) on the right.
- **Upcoming, Circles, Reminders:** the page title (Newsreader 600, 36pt) replaces the wordmark. One header only, with the avatar on the right.
- **No filter chips on any header** (see 7).

### 5. Logo mark
- **What changes:** the plain square next to the wordmark is replaced by the "burst from the square" mark: the ink square with four pieces breaking out of the top-right corner.
- **Drawing:** use `react-native-svg` with viewBox `0 0 48 48`:
  ```
  <Rect x=3 y=13 width=32 height=32 rx=9 fill=#3B2419/>
  <Rect x=33 y=4 width=10 height=4.5 rx=1.6 fill=#F5866B transform="rotate(-32 38 6.2)"/>
  <Circle cx=43.5 cy=17 r=2.8 fill=#2E4A6B/>
  <Path d="M24 2.5 30 4l-4.6 4.3z" fill=#E0A33C/>
  <Path d="M38.5 26c1.4-1.8 2.8 1.8 4.2 0s2.8 1.8 4.2 0" stroke=#6E9E6A strokeWidth=2.2 strokeLinecap=round fill=none/>
  ```
- **Alignment in the header:**
  - Render the mark at 30pt.
  - Align it to the **square**, not the SVG box: the bottom of the square sits on the wordmark's baseline, so the square is about the cap height of the "C" and the pieces rise above the letters.
  - Gap of 4pt between the mark and the wordmark.
- **Small sizes:** at 16pt and below, use the plain ink square (x4 y4 w40 h40 rx11) without the pieces.
- **Optional, if time allows:** on a day with a birthday, the pieces do a single short burst outward and settle (about 600ms) the first time Calendar opens that day. Respect Reduce Motion.
- **Not in scope:** the app icon and favicon. They need a proper drawing pass first.

### 6. "Next up" on Calendar
- A section label "NEXT UP" (section-label style, 14 above, 8 below, 24 from the left) above a single 72pt card row:
  - **Disc:** 48pt, in the circle colour, or the Uncategorised tint `#E8DBC6` with ink text.
  - **Name:** Figtree 700 16.
  - **Subtitle:** "{circle} · {Weekday d Mon}", for example "Uncategorised · Fri 11 Dec".
  - **Countdown pill:** on the right. Coral for the nearest upcoming birthday (for example "in 1 day"), grey `#EDE4D6` everywhere else (for example "22d"), as in the current build.
- **Tap:** opens the person.

### 7. Remove the circle filter
- Delete the filter chip rail from Calendar and Upcoming, and any filter state, persistence and empty states tied to it.
- Calendar and Upcoming always show everyone.
- Browsing by circle moves to the circle screen (10). Finding a person moves to search (11).

### 8. Calendar grid
- **Fixed layout:** always 6 rows × 7 columns, so the month never changes height.
  - Row gap 10.
  - Cell height 46.
  - Day shape: a 38 × 38 rounded square, radius 12, centred in the cell.
  - Number: Figtree 500 17.
- **Fit:** with the compact header and the Next up row, the whole month must sit above the tab bar on an iPhone 15/16 Pro without scrolling.
- **Month header:** title (Newsreader 26) with 44pt round previous/next buttons. Every control is at least 44pt.
- **Next-month days:** number in out-of-month colour, with fill and markers at 55% opacity.

### 9. Birthday markers on calendar days (final rule)
Work this out per day, from the people whose birthday falls on it.

**Fill** (the 38pt day shape):
- The **circle's tint** if every birthday that day is in the same circle, however many people.
- **Neutral** (`#EFE6D8`) if the day mixes circles or the birthdays are Uncategorised.
- No fill if there are no birthdays.

**Markers:** centred horizontally, and vertically centred **on the bottom edge of the day shape**.
- **1–3 people:** one dot per person.
  - 7pt circle in that person's circle colour; Uncategorised uses `#A88C6E`.
  - 2pt `#FFFDF9` ring around each dot.
  - 5pt gap between dots.
  - Order the dots grouped by circle.
- **4 or more people:** replace the dots with one count bubble showing the total, for example "6".
  - Height 15, min width 17, padding 0 4, radius 8.
  - Background `#FFFDF9`, 1pt border `rgba(59,36,25,.35)`.
  - Figtree 700 9.5pt in ink.
  - No ring. One style, always.

**Today:**
- A 1.5pt solid ink outline, offset 3pt outside the day shape, and the number in Figtree 800.
- The normal fill and markers still apply underneath.

**Selected (tapped day):**
- A 2pt dashed ink outline, offset 3pt.
- It never changes the fill or markers.
- Tapping today keeps the solid outline; no dashed outline on today.

**Accessibility:** give each day an `accessibilityLabel` such as "22 December, selected, 2 birthdays: Uni, family". Never rely on colour alone. The day sheet lists names.

The reference's "Every state" row shows 14 cases. Match all of them:
- **Today:** with no birthdays, with 1 person, with 4+ people.
- **Unselected days:** 1 person, 2 in the same circle, Uncategorised, mixed, 3 people, 4+ people, 4+ in one circle.
- **Selected:** with no birthdays, with 2 people, with 4+ people.
- **Next-month day.**

### 10. Circle colours limited to the palette
- The circle colour picker offers **only the five palette colours** above.
- **Existing circles** with other colours (the dev data has black and maroon): map each to the nearest palette colour by hue on first launch after the update, with no prompt.
- **Circle colour use everywhere:** date discs, dots, Circles cards.
- **Day fills:** always use the tint, never the full colour.

### 11. Circle screen (tap a circle)
- Every card on the Circles tab opens a pushed screen for that circle:
  - **Header:** back button (44pt) labelled "Circles", a 44pt colour dot, the circle name (Newsreader 36), and "{n} people · next birthday in {d} days".
  - **"COMING UP":** the circle's people in date order, as standard birthday cards (disc, name, "turns {age}" when the year is known, countdown pill).
  - **"CIRCLE SETTINGS":** Colour (opens the five-colour picker) and Rename. **No** "Show on calendar" toggle.
- The tab bar stays visible, with Circles selected.

### 12. Search
- **Opening it:** on Upcoming, pull down (or tap a search icon in the header) to reveal a 44pt search field: page-card background, 1.5pt ink border when focused, magnifier icon, clear (×) button, and a "Cancel" text button in coral.
- **Behaviour:**
  - Search all birthdays by first name and surname, case-insensitive, substring match, as you type.
  - Results show a label "{n} PEOPLE", then the standard Upcoming cards with the matched characters in coral bold.
  - The tab bar hides while the keyboard is up.
  - "Cancel" clears the search and returns to the normal list.

### 13. Leap-day birthdays
- People born on 29 February celebrate on **28 February** in non-leap years. The date disc, list position, countdown, Next up and reminders all use 28 Feb that year.
- Their subtitle reads "Born 29 Feb · celebrating 28th" in non-leap years.
- Currently the build labels 2027 as "Feb 29". Fix it.

### 14. Add birthday: invalid days
- After a month is chosen, days that don't exist in it (for example 30 and 31 for February, 31 for April) show at 25% opacity, can't be tapped, and are skipped by VoiceOver.
- **29 February is always allowed,** whatever the year (leap-day birthdays).
- If a day is already picked and the month changes so it becomes invalid, clamp it to the month's last valid day.

### 15. Page titles and section labels
- **Upcoming:** title "Upcoming". Sections "THIS WEEK" then month groups ("JANUARY 2027").
- **Section labels** share one style everywhere: Next up, This week, the month groups, Coming up, and Circle settings.

## Acceptance checklist
- [ ] Tab bar is sand with a cream-white rounded-rectangle selected pill; "Reminders" isn't cramped; + is 60pt and coral.
- [ ] Content blurs under the tab bar and the last item of every list scrolls clear of it.
- [ ] Status bar has a solid page-colour fill and fade; nothing overlaps the time or icons when scrolling.
- [ ] No tagline; Calendar header is one row with the new logo mark aligned to the wordmark baseline.
- [ ] No filter chips anywhere; no filter state left in code.
- [ ] Next up is a labelled single row.
- [ ] Calendar is always 6 rows, fits on screen above the tab bar, and matches every marker state in the reference.
- [ ] Circle colours are limited to the palette; old colours are migrated.
- [ ] Circle cards open a circle screen; Upcoming has working search.
- [ ] 29 Feb birthdays show and fire on 28 Feb in 2027; Add birthday disables invalid days.
- [ ] All new controls are at least 44pt and have accessibility labels.

## Not in this phase
Don't build these. They're recorded so they aren't mistaken for missing work.
- **Remembering mode** (someone who has died): roadmap. Its hollow-dot calendar state isn't part of the marker spec yet.
- **Hiding a circle** from the calendar: dropped.
- **Dark mode** versions of tints, rings and the bubble: still to be designed.
- **Onboarding nudge** to create circles: still to be decided.
- **App icon and favicon** with the new mark: needs a drawing pass first.
- **Earlier review notes not yet decided:**
  - the "Delete {first name}" button copy
  - per-person reminder "using defaults" labels
  - the day sheet height
  - grey-text contrast checks