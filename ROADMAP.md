# Confetti — Roadmap

Tracks progress against `docs/ai_workflow_instructions.md`. Updated at the end
of each phase or milestone.

## Status

| Phase | Status |
|---|---|
| 0 — Understand the existing application | Done |
| 1 — Complete web authentication | **Done** (9 Dec 2026) |
| 2 — Complete and stabilise the web application | **Done** (10 Dec 2026) |
| 3 — Shared architecture and repository preparation | **Done** (10 Dec 2026) |
| 4 — Native mobile application foundation | **Done** (10 Dec 2026) |
| 5 — Mobile authentication | **Done** (10 Dec 2026) |
| 6 — Mobile feature parity | **Done** (10 Dec 2026) |
| 7 — Birthday reminders and notifications | **Done** (10 Dec 2026; iPhone push deferred) |
| 7.5 — UI tweaks | **Done** (14 Dec 2026) |
| 7.6 — Adding people to circles | **Done** (14 Dec 2026) |
| 7.6b — Web catch-up (Phase 7.5 changes on the web) | **Done** (14 Dec 2026) |
| 7.7 — Own domain and email sending | **Done** (15 Dec 2026) |
| 7.9 — Ten circle colours and your own birthday | **Done** (PRs #18, #19); hex-column clean-up still to do (`docs/phase-7.9-plan.md`) |
| 7.10 — Gift ideas | **Paused** (16 Dec 2026): the feature awaits the owner's approval; plan in `docs/phase-7.10-plan.md` |
| 7.8 — Native iOS builds, push and TestFlight | **In progress**: development build, push and email links done (17 Dec 2026); TestFlight next (`docs/phase-7.8-plan.md`) |
| 8 — Production readiness | Not started |
| 9 — Testing and beta distribution | Not started |
| 10 — Public release | Not started |

## Phase 1 — Complete web authentication (done)

- Sign up, email verification, log in, log out, forgotten password, reset,
  persistent sessions, redirects, account settings (name, time zone), change
  password, account deletion.
- `profiles` table (owner-only RLS, created by trigger at sign-up).
- User data cascades from `auth.users`; people can only be placed in circles
  with the same owner (composite foreign key).
- RLS isolation script (`supabase/tests/rls_isolation.sql`) run with two users.
- Supabase Auth, Resend SMTP (test sender), templates and redirect URLs
  configured; `SUPABASE_SECRET_KEY` and `ACCOUNT_DELETION_ENABLED` set locally
  and on Vercel.
- Manual end-to-end checklist in `docs/auth-setup.md` fully ticked.

Outstanding from Phase 1 (accepted):
- Auth emails only reach the Resend account's inbox until a sending domain is
  verified (`docs/auth-setup.md` step 4b).
- Unconfirmed, abandoned sign-ups are not cleaned up yet.

## Phase 2 — Complete and stabilise the web application (done)

Approved plan:
1. [x] `ROADMAP.md` and development principles in `CLAUDE.md`.
2. [x] Shared date logic with tests: leap-day rule, date validation, "today"
   in the user's saved time zone, Upcoming grouping fix.
3. [x] Database checks: reject impossible dates and out-of-range years.
4. [x] Server Actions: consistent results, friendly errors, "not found" when
   nothing changed; pending states; confirmation before destructive actions;
   gift notes editable on the profile.
5. [x] Error/loading routes, empty states, accessibility pass, remove sample
   data, duplicate fetches and debug logging.
6. [x] Checks and a manual test checklist (`docs/phase-2-testing.md`).

Waiting on the owner:
- [x] Run `supabase/checks/find_invalid_rows.sql`, then migration
  `20261210120000_people_circles_checks.sql`: applied 10 Dec 2026; all 9
  new checks present, alongside 2 older checks from the original schema.
- [x] Manual checklist in `docs/phase-2-testing.md`: approved by the owner.
- [x] Review and merge branch `feature/phase-2-web-stabilise`: merged.

## Phase 3 — Shared architecture and repository preparation (done)

Repository structure: see `README.md`.

1. [x] pnpm monorepo: web app moved unchanged into `apps/web`; root scripts
   run checks across all packages.
2. [x] One shared package, `@confetti/core` (`packages/core`): types,
   database types and row mappers, date/birthday/calendar/upcoming logic,
   auth and record validation, colour contrast, design tokens, navigation
   names. Web imports it as `@confetti/core/<module>`.
3. [x] Web-only kept in `apps/web`: Server Actions, FormData parsing,
   cookies, Proxy, Supabase SSR/browser/admin clients, all UI.
4. [x] Guardrails: core has no DOM/Node types and lint blocks React, Next.js,
   Expo, React Native and `@supabase/ssr` imports; a test keeps
   `globals.css` in sync with the shared tokens.
5. [x] Supabase clients typed with the shared `Database` type.
6. [x] Checks pass: typecheck, lint, test (48 core + 34 web), build.

Waiting on the owner:
- [x] Vercel: Root Directory set to `apps/web`; preview deployment builds.
- [x] Manual check of the preview deployment: passed (10 Dec 2026).
- [x] Review and merge the pull request: merged (PR #2); production builds from `apps/web`.

Rolling out without breaking the live site: the Root Directory is a
project-wide Vercel setting, but production only rebuilds when `main`
changes. Push the branch, change Root Directory to `apps/web`, redeploy the
branch preview and test it, then merge. Until the merge, the live site keeps
serving its current deployment. To undo, clear Root Directory and redeploy.

## Phase 4 — Native mobile application foundation (done)

Owner decisions (10 Dec 2026): native StyleSheet + shared tokens (not
NativeWind), Expo SDK 58 now and upgrade to 59 once stable, test on iPhone
with Expo Go, no Apple Developer account yet.

1. [x] `apps/mobile`: Expo SDK 58 (React Native 0.88, React 19.3), Expo
   Router, TypeScript strict; `expo install --check` clean.
2. [x] Navigation: four tabs behind the floating Confetti tab bar with the
   coral Add button; native page sheets (Add birthday, Account); half-height
   day sheet; pushed profile with native back swipe; error boundary;
   not-found screen.
3. [x] Theme from `@confetti/core` tokens: Geist and Fraunces (only used
   weights bundled), type scale, spacing, radii, shadows, 44pt targets.
4. [x] Reusable native components; safe-area, status bar and keyboard
   handling; web icon set via react-native-svg.
5. [x] Placeholder app icon and splash (`scripts/generate-icons.py`).
6. [x] Dev-only design preview with sample data; Add birthday form runs the
   shared validation on the phone.
7. [x] Checks: typecheck, lint (web, core, mobile), test, web build, iOS and
   Android bundles (`expo export`). Guide: `docs/mobile.md`.

Waiting on the owner:
- [x] Run the app on the iPhone (Expo Go) and go through the checks:
  passed (10 Dec 2026).
- [x] Review and merge: merged (PR #3).

## Phase 5 — Mobile authentication (done)

Owner decisions (10 Dec 2026): emails carry a code for the app alongside the
web link; account deletion runs on a web app endpoint.

1. [x] Supabase client in the app (publishable key, shared `Database`
   type); session in the Keychain/Keystore; foreground token refresh.
2. [x] Protected navigation (`Stack.Protected`): auth screens, app, and a
   locked password-reset state.
3. [x] Log in, sign up, verify with code, resend with cooldown, forgot
   password, reset code, choose a new password; web rules and messages.
4. [x] Account: name, time zone, change password, log out, delete account.
5. [x] `POST /api/account/delete` on the web (token-verified, password
   re-checked, shared with the web's delete action).
6. [x] Checks: typecheck, lint, test (50 core + 34 web), web build, iOS and
   Android bundles; endpoint rejects missing/invalid tokens (401) and GET
   (405) locally.

Waiting on the owner:
- [ ] Add the code line to the three email templates in Supabase
  (`docs/auth-setup.md` step 5).
- [x] Manual test on the iPhone, including web ↔ mobile accounts: passed
  (10 Dec 2026). Time zone list fixed after the first test.
- [ ] After merging: delete a test account from the phone (needs the
  deployed endpoint).
- [x] Review and merge: merged (PR #4); deletion endpoint deployed.

## Phase 6 — Mobile feature parity (done)

1. [x] Data layer (`apps/mobile/src/data`): birthdays and circles read and
   saved through supabase-js under RLS, validated with the shared rules;
   lists refetched after each save, on pull to refresh and when the app
   returns to the foreground. "Today" follows the saved time zone.
2. [x] Shared messages (`@confetti/core/errors`) and locale-free date labels
   (`formatLongDate`, `toIsoDate`) used by the web actions and the app.
3. [x] Calendar: Next up, circle filter, month grid with circle-coloured
   dots, 12 months ahead; a day opens a sheet with its birthdays and
   "Add birthday on …".
4. [x] Upcoming: This week / This month / Next month / later months, with
   countdowns and the circle filter.
5. [x] Profiles: next birthday and age, gift notes (saved on the profile),
   Edit, Delete with confirmation.
6. [x] Add and Edit birthday: day and month grids, optional year, circle,
   gift notes when adding; opened pre-filled from a day or a circle.
7. [x] Circles: cards with counts and initials, New circle, Edit circle
   (name, colour swatches or a hex code, its people, add someone, delete),
   Uncategorised.
8. [x] Checks: typecheck, lint, test (54 core + 34 web), web build, iOS and
   Android bundles.

Waiting on the owner:
- [x] Manual test on the iPhone, including changes made on the web showing
  in the app and the other way round: passed (10 Dec 2026).
- [x] Review and merge: merged (PR #5).

## Phase 7 — Birthday reminders and notifications (done)

Owner decisions (10 Dec 2026): server-scheduled reminders (Option B in
`docs/notifications.md`), the worker as a web app endpoint called by
Supabase Cron, email included, Apple Developer account later.

1. [x] Migration `20261211120000_reminders` (additive): settings, per-person
   overrides, push devices, deliveries (unique: no duplicates).
2. [x] Shared rules in `@confetti/core/reminders`: schedule, time zones,
   due checks, wording (tested in several server zones).
3. [x] Worker `POST /api/reminders/run`: due users, claim, send (Expo Push,
   Resend), retry failures, prune old records.
4. [x] Web: Reminders page and profile switches save.
5. [x] Mobile: Reminders tab, delivery time, profile switches, push
   registration and tap-to-open.
6. [x] Checks: typecheck, lint, test (65 core + 39 web), web build, iOS and
   Android bundles; endpoint refuses calls until configured (503) and GET
   (405) locally.

Owner steps (`docs/notifications.md` → "Setting it up"):
- [x] Migration and `supabase/tests/reminders_rls.sql` (PASSED).
- [x] Vercel env vars: `REMINDERS_CRON_SECRET`, `RESEND_API_KEY`.
- [x] Merged (PR #6); pg_cron/pg_net enabled; cron job `confetti-reminders`
  scheduled. Calls to the endpoint return 200.
- [x] Email reminder tested end to end (10 Dec 2026).

Deferred (owner decision, 10 Dec 2026), now scheduled in Phase 7.8:
- [ ] Push on iPhone: needs the Apple Developer account → EAS development
  build → test push (steps in `docs/notifications.md`). Email reminders
  cover it meanwhile.

## Phase 7.5 — UI tweaks (done)

Mobile UI polish from the design review of 10 Dec 2026. Spec and visual
reference: `docs/phase 7.5/phase_7.5_ai_workflow.md` and
`docs/phase 7.5/Confetti Mobile Rework (1).pdf`. Owner decisions on the
review (10 Dec 2026): keep the Geist and Fraunces fonts (the handoff named
Figtree and Newsreader) with the handoff's sizes and weights; adopt the new
brand colours on web and mobile; limit circle colours to the palette on both
apps with a migration; keep Delete on the new circle screen; open search
from a header button only (pull down stays refresh).

Tweaks (built and tested by the owner):
- [x] 1. Tab bar: sand, rounded raised selected tab, tabs sized to labels, 60pt coral +
- [x] 2. Blur behind the tab bar (iOS blur; Android shows the cream fade only) and list clearance
- [x] 3. Status-bar fill with a 16pt fade
- [x] 4. One-row headers; tagline removed
- [x] 5. "Burst from the square" logo mark, aligned to the wordmark baseline
- [x] 6. Next up as a labelled single card
- [x] 7. Circle filter removed (Calendar, Upcoming, day sheet)
- [x] 8. Calendar always six rows, sized to fit above the tab bar
- [x] 9. Final birthday markers (fill, dots, count bubble, today, selected, faded)
- [x] 10. Circle colours limited to the five-colour palette (web and mobile) and migrated
- [x] 11. Circle screen inside the Circles tab (Colour, Rename, Delete)
- [x] 12. Search on Upcoming
- [x] 13. Leap-day birthdays show 28 Feb with "Born 29 Feb · celebrating 28th"
- [x] 14. Add birthday: invalid days faded, hidden from VoiceOver, day clamped on month change
- [x] 15. One section-label style everywhere
- [x] 16. Next up carousel (product review, 13 Dec 2026): everyone sharing the
  soonest birthday date swipes in Next up, with dots in the label row (web
  also has arrows for mouse users and arrow keys); one person keeps the single card

Owner steps:
- [x] Apply `supabase/migrations/20261212120000_circle_palette.sql` in the
  SQL Editor (applied and verified 14 Dec 2026, after merging; it rewrites non-palette circle colours to the
  nearest palette colour and adds a CHECK)
- [x] Test on iPhone

Not in this phase (from the handoff): Remembering mode (roadmap), hiding a
circle (dropped), dark-mode markers, onboarding nudge to create circles, the
app icon and favicon with the new mark, and the undecided review notes. The
optional logo burst animation was not built.

## Phase 7.6 — Adding people to circles (done)

Follow-up to Phase 7.5 (owner request, 14 Dec 2026). Spec:
`docs/phase 7.5/confetti_add_to_circles.md`; reference:
`docs/phase 7.5/Confetti Add People to Circles.pdf`. Starts after Phase 7.5's
circle palette migration. The data model is unchanged: one circle per person,
so adding someone from another circle moves them.

Built on web and mobile:
- [x] 1. "Add people" on the circle screen (empty state; button by PEOPLE)
- [x] 2. Choice sheet: "Add from your birthdays" / "New birthday"
- [x] 3. Tickable list: search, sections, "Moves from…", footer summary, one batch write
- [x] 4. Toast after adding ("3 people added to Uni"), without Undo
- [x] 5. New birthday with the circle preselected, confirmed with a toast
- [x] 7. New circle in two steps, with a shared-colour note

How it's built: the list, its wording and the shared-colour note are in
core (`packages/core/src/addPeople.ts`, tested). Saving is one update of
`people.circle_id` for the ticked ids (web Server Action
`movePeopleToCircle`, mobile `DataProvider.movePeopleToCircle`); the
existing composite foreign key keeps people in their owner's circles. No
migration. Mobile: a native sheet for the choice, a modal for the list
(`circle/pick/[id]`, `step=new` for a new circle), a new toast. Web: the
choice in a dialog, the list in the circle drawer, the existing toast.
The mobile circle screen's list label is now "People" (was "Coming up"), as
in the spec.

Owner steps:
- [x] Tested on web and iPhone (14 Dec 2026)

Owner decisions (14 Dec 2026): build on web and mobile; keep the existing
Geist/Fraunces fonts and existing colour tokens (no new colours).

Not in this phase: people in several circles, phone contacts import, more
than five circle colours.

Possible future features, depending on user testing (owner, 14 Dec 2026):
- Undo on the "added to circle" toast (spec item 4), restoring everyone's
  previous circle
- Swipe to remove a person from a circle (spec item 6), back to
  Uncategorised, with an accessibility action

## Phase 7.6b — Web catch-up (done)

Phase 7.5 was a mobile-only polish pass; this brings the web app in line
with it (owner request, 14 Dec 2026). Same rules and logic from
`@confetti/core`; no new dependencies, no database changes.

- [x] Logo: the "burst from the square" mark next to the wordmark, its
  square resting on the text baseline (`ConfettiBrand`).
- [x] Web app icon (owner request): the burst mark as the browser-tab icon
  (`app/icon.svg`, with a 32px `favicon.ico` fallback) and the iPhone
  home-screen icon (`app/apple-icon.tsx`, on the page colour). The mobile
  app's own icon is unchanged until Phase 7.8/10.
- [x] Calendar day markers: tint fill, ringed dots for 1–3 people, a count
  bubble for 4+, solid outline for today, dashed for the selected day,
  next-month days faded (`getDayMarkers`, `formatDayLabel`).
- [x] Calendar always shows six weeks, so the card keeps its height.
- [x] 29 February birthdays show 28 Feb in non-leap years with "Born 29 Feb ·
  celebrating 28th" (`BirthdayRow`).
- [x] Search on Upcoming: always-visible field, "{n} people", matched
  letters in coral bold, Cancel and Escape clear it.
- [x] Circle filter removed from Calendar and Upcoming (owner decision:
  match mobile; browse by circle on Circles, find people with search).
- [x] Add/edit birthday: days a month doesn't have are disabled and a picked
  day is clamped when the month changes; 29 Feb always allowed.
- [x] Uncategorised discs use the palette beige; section labels share one
  style (11px, bold, 0.14em).

Not carried over (mobile-only): floating tab bar and blur, status-bar fill,
pull-to-refresh.
## Plan update (14 Dec 2026): domain and Apple Developer Programme

Owner decisions after the Next up carousel review:
1. **Buy a domain now**, ahead of the mobile launch, to verify a sending
   domain with Resend (staying on Resend's free plan).
2. **Join the Apple Developer Program** (annual membership) for native iOS
   builds, push, universal links, TestFlight and, later, the App Store.

Effect on the plan: two setup phases, 7.7 and 7.8, come before Phase 8.
The domain comes first because the iOS work depends on it: universal links
need a web domain to host Apple's association file, and the iOS bundle
identifier (permanent once the app is in App Store Connect) usually follows
the domain. Phase 9 now builds on the TestFlight set-up from 7.8, and part
of its multi-user testing moves into 7.7. App Store submission stays in
Phase 10 and still needs the owner's explicit approval.

### Agreed decisions (14 Dec 2026)

Agreed means decided, not set up: none of these exist yet. Setup progress
is tracked separately below and in Phases 7.7 and 7.8.

| Decision | Agreed | Status |
|---|---|---|
| Domain | `nevermissaday.app`, bought through Vercel; Vercel is the registrar and DNS host | **Bought** (14 Dec 2026) |
| Web app address | `nevermissaday.app` (`www` redirects to it; the old `confetti-rho-blue.vercel.app` still works) | **Done** (14 Dec 2026) |
| Email sending | Resend, verified sending subdomain `mail.nevermissaday.app`: `hello@mail.nevermissaday.app` for auth, `reminders@mail.nevermissaday.app` for reminders | **Done** (14 Dec 2026) |
| Resend plan | Free plan until usage justifies an upgrade | Agreed (current plan) |
| Apple Developer Program | Annual membership, **individual** enrolment, through the Apple Developer app | **Enrolled and paid** (15 Dec 2026); awaiting Apple's approval |
| App Store seller | Individual for now (the owner's legal name shows as seller). Before the public launch (Phase 10), decide whether to convert the same membership to an organisation (needs a registered company and a free D-U-N-S number; Apple Support converts it, the app stays). No second developer account needed; the business partner can be added to the team in App Store Connect → Users and Access at no cost | Agreed (15 Dec 2026); decide by Phase 10 |
| iOS bundle identifier | `app.nevermissaday.confetti` (subject to availability and final confirmation; permanent once the app exists in App Store Connect) | Agreed; not registered |
| Android | Google Play registration and Android publication deferred until the iOS app is stable; cross-platform compatibility kept throughout (shared core, Android bundle builds, Expo Go/emulator checks) | Agreed |

### Setup status

Each box is ticked only when the step has actually been completed and
checked.

- [x] `nevermissaday.app` bought, through Vercel (14 Dec 2026)
- [x] Nameservers propagated (Vercel DNS answering for the domain)
- [x] `mail.nevermissaday.app` verified in Resend, EU region (14 Dec 2026)
- [x] Supabase auth emails sent from `hello@mail.nevermissaday.app`;
  password reset to a non-Resend address arrived (14 Dec 2026)
- [x] Reminder emails sent from `reminders@mail.nevermissaday.app`;
  test reminder arrived (14 Dec 2026)
- [x] Web app served at `nevermissaday.app`, `www` redirecting to it;
  Supabase Site URL switched; password reset tested on it (14 Dec 2026)
- [x] Mobile `EXPO_PUBLIC_WEB_URL` set to `https://nevermissaday.app`
  (local `.env` and `.env.example`); mobile password reset by
  emailed code tested (14 Dec 2026)
- [x] Apple Developer Program enrolment submitted and paid, individual
  (15 Dec 2026); confirmation email received
- [x] Apple Developer Program enrolment approved (16 Dec 2026)
- [x] Bundle identifier `app.nevermissaday.confetti` registered with Apple
  by EAS during the first build (16 Dec 2026)

## Phase 7.7 — Own domain and email sending (done)

Goal: auth and reminder emails sent from Confetti's own verified domain, so
any user can receive verification and password-reset emails. Mostly
configuration; little or no code.

Depends on: `nevermissaday.app` (bought through Vercel, 14 Dec 2026).
All DNS records are added in Vercel: Dashboard → Domains →
`nevermissaday.app` → DNS Records.

Owner steps (in order, guided one at a time; reference: `docs/auth-setup.md`
→ 4b and 4c):
- [x] Buy `nevermissaday.app` (through Vercel, 14 Dec 2026).
- [x] Wait for nameserver propagation.
- [x] Resend → Domains → add `mail.nevermissaday.app`; add the records it
  lists in Vercel's DNS Records; wait for **Verified**. (The free plan
  allows one domain.) Done with Resend's automatic setup, 14 Dec 2026.
- [x] Resend → new API key `confetti-mail-nevermissaday`, sending access,
  limited to that domain (kept in the owner's password manager).
- [x] Supabase → Auth → SMTP Settings: sender
  `hello@mail.nevermissaday.app` and the new key; tested (14 Dec 2026).
- [x] Delete the old test key in Resend (14 Dec 2026). Only
  `confetti-mail-nevermissaday` remains.
- [x] DMARC record `_dmarc` TXT `v=DMARC1; p=none;` in Vercel DNS; visible
  publicly (15 Dec 2026).
- [x] Supabase → Auth → Rate Limits: keep the default 30 an hour (decided
  15 Dec 2026; Resend's free plan caps at 100 a day, 3,000 a month, shared
  by auth and reminder emails, so a higher hourly limit wouldn't help).
- [x] Vercel → env var `REMINDER_EMAIL_FROM` =
  `Confetti <reminders@mail.nevermissaday.app>` (added) and
  `RESEND_API_KEY` set to the domain-limited key; redeployed; test
  reminder arrived (14 Dec 2026).
- [x] Web app: Vercel → Project → Settings → Domains → add
  `nevermissaday.app` (and `www` redirecting to it; Vercel's default had
  `www` as primary, which broke email links until swapped). Because Vercel
  hosts the DNS, it creates the records itself; then Supabase →
  Auth → URL Configuration: **Site URL** `https://nevermissaday.app` and the
  new **Redirect URLs** (keep the `vercel.app` ones until everything is
  switched). Mobile: `EXPO_PUBLIC_WEB_URL` points at the new address.

Claude:
- [x] Update docs and checklists for the new sender and URLs; no code
  assumes the `vercel.app` address, and the reminder sender's fallback is
  now `reminders@mail.nevermissaday.app` (15 Dec 2026).
- [x] Remove the "temporary email restrictions" notes (15 Dec 2026).

Testing milestone (owner, with Claude's checklist):
- [x] Sign up, verify, resend and reset password with addresses that aren't
  the Resend account's (web and mobile): resets tested on web and mobile;
  a new user (business partner) signed up and verified with their own
  address (15 Dec 2026).
- [x] A reminder email arrives from the new sender (14 Dec 2026).
- [x] Two real accounts: data stays separate between them, checked both
  ways (15 Dec 2026; the multi-user part of Phase 9, brought forward).

Follow-up for later phases (not part of 7.7):
- A receiving address such as `support@nevermissaday.app` (the domain only
  sends; it has no mailboxes). Needed by Phase 8 (privacy policy and support
  contact) and Phase 10 (App Store listing). Options to decide then: email
  forwarding to the owner's inbox, or a paid mailbox (Google Workspace,
  Fastmail, iCloud+ custom domain). Must not clash with Resend's records on
  `mail.`.

## Phase 7.8 — Native iOS builds, push and TestFlight (in progress)

Goal: replace Expo Go with Confetti's own iOS builds, turn on push
reminders, open email links straight in the app, and give testers the app
through TestFlight.

Depends on: Apple Developer membership being active; Phase 7.7 (universal
links use `nevermissaday.app`).

Owner steps:
- [x] Confirm individual enrolment and enrol in the Apple Developer Program
  (15 Dec 2026, Apple Developer app).
- [x] Wait for approval: approved 16 Dec 2026.
- [x] Decisions agreed (16 Dec 2026): all six as proposed.
- [x] App Store Connect agreements accepted (16 Dec 2026).
- [x] Approve the plan (`docs/phase-7.8-plan.md`): PR #22 merged (16 Dec 2026).
- [ ] Confirm the bundle identifier `app.nevermissaday.confetti` is
  available; App Store Connect: accept the agreements and create the app
  record with it.
- [x] Expo: free account `dbrowne14`, logged in (16 Dec 2026).
- [x] iPhone registered for development builds; Developer Mode on
  (16 Dec 2026).
- [ ] Add internal TestFlight testers (people in your App Store Connect
  team; no Apple review needed).

Claude (each step proposed and approved first):
- [x] EAS set-up: `eas.json` profiles (development, preview, production;
  build numbers counted by EAS), bundle identifier, Team ID, export
  compliance, Expo project `@dbrowne14/confetti`, public settings as EAS
  environment variables, `expo-dev-client` (16 Dec 2026).
- [x] Development build on your iPhone; Expo Go is no longer needed day to
  day (16 Dec 2026).
- [x] Push reminders end to end: push key created by EAS; a reminder
  arrived and opened the person (17 Dec 2026).
- [x] Router deprecations from the SDK patch update: `Protected` redirects
  use route names, `(auth)` uses `anchor` (17 Dec 2026).
- [x] Universal links (17 Dec 2026): the web serves
  `/.well-known/apple-app-site-association` claiming only `/auth/open`
  (PR #24; Apple's CDN has it); the app declares
  `applinks:nevermissaday.app`, handles links in `app/auth/open.tsx` with the
  shared rules in `@confetti/core/emailLinks`, and asks for emails with
  `/auth/open` links. Website emails keep `/auth/confirm` and stay in the
  browser. Emailed codes still work. Redirect URL added in Supabase.
- [x] App icon: the burst mark on the page colour, as on the web (iOS, and
  the Android adaptive foreground). The splash is unchanged.
- [ ] Preview/production build uploaded to TestFlight for internal testing.

Testing milestone:
- [x] The development build runs on your iPhone with the same features as
  Expo Go (17 Dec 2026).
- [x] A push reminder arrives at the set time, and tapping it opens the
  person (17 Dec 2026). Log out and in, and the reset-code flow, re-tested
  after the router changes.
- [x] Tapping a password-reset email link on the iPhone opens the app on
  Choose a new password (17 Dec 2026).
- [ ] A TestFlight build installs for an internal tester.
- [x] Re-test the known issue "frozen refresh spinner after a quick tab
  switch" in the native build: no longer happens (17 Dec 2026).

Not in this phase: external TestFlight testers (need Apple's beta review
and the privacy policy from Phase 8), App Store submission (Phase 10),
Android builds and Google Play (deferred until the iOS app is stable; the
Android bundle keeps being checked so the app stays cross-platform).

## Phase 7.9 — Ten circle colours and your own birthday

Owner request, 15 Dec 2026. Spec: `docs/phase 7.5/confetti_colours_and_your_bday.md`
and its PDF (they call it "Phase 7.7"; renamed because 7.7 became the domain
work). Built before Phase 7.8 while Apple reviews the enrolment. Plan, agreed
decisions, migrations and tests: `docs/phase-7.9-plan.md`.

- [x] Plan approved (15 Dec 2026)
- [x] Part 1: ten circle colours, one per circle (migration, web, mobile):
  merged (PR #18), database tests passed. Owner applies `20261216120000_circle_colour_keys.sql`
  and runs `supabase/tests/circle_colours.sql` **before** the preview test
  and the merge (the new code reads `colour_key`).
  Found while building: a flagged circle can claim its own colour once it's
  free (clients may clear `needs_colour`, never set it).
  Picker labels (owner decision, 15 Dec 2026): no colour names or
  "Selected" on screen; only the owning circle's name under taken colours
  and "Current" when editing. Screen readers still hear the colour names.
- [x] Part 2: your own birthday, "The burst" (migration, web, mobile, greeting):
  merged (PR #19), migration applied and tested. Owner applies `20261217120000_own_birthday.sql` and runs
  `supabase/tests/own_birthday.sql` (and `rls_isolation.sql`) before the
  merge. The apps read profiles with `select("*")`, so they still load
  before it's applied (the birthday then reads as not set); saving a
  birthday and the greeting email need it.
  Owner decisions, 16 Dec 2026: Next up shows your card only when your
  birthday really is next (alongside anyone on the same day), never ahead
  of a sooner one; "Add yours" on Account is ink with the logo mark.
  Changes from the plan: `own_birthday_deliveries` also has `status` and
  `attempts`, so a failed greeting retries like other reminders; the
  database also refuses 29 February in a non-leap year and a full date in
  the future; the greeting uses the app's serif (Fraunces), not the spec's
  Newsreader; on mobile the Birthday setting is a screen in the Account
  sheet, like Name and Time zone; the burst on mobile animates the pieces
  as one group (scale and fade from the square's corner).
- [ ] Later clean-up: drop the old hex colour column (needs approval)

## Phase 7.10 — Gift ideas (paused)

Owner request, 15 Dec 2026. Spec: `docs/additional_phase/additional_phase_gift.md`
and its PDF. **Paused 16 Dec 2026:** the feature itself needs the owner's
approval before any build work; Phase 7.8 goes first meanwhile. Plan, agreed decisions, migration and
tests: `docs/phase-7.10-plan.md`.

- [x] Spec reviewed; decisions agreed (15 Dec 2026): one-line notes become
  just the title; the detail sheet saves as you go (Done only); Add
  birthday gets a one-line "Gift idea" field; deleting an idea asks first;
  the app's own fonts; `bigint` ids.
- [ ] Plan approved
- [ ] Data and core
- [ ] Person page and detail sheet
- [ ] The + menu and quick capture
- [ ] Indicators across the app
- [ ] Later: drop the old `gift_notes` column (needs approval)

## Technical decisions

| Date | Decision | Why |
|---|---|---|
| Dec 2026 | Server Actions for all writes; RLS as the security boundary | Server-side checks, no privileged keys in the browser |
| Dec 2026 | Account deletion = delete auth user; data cascades in one transaction | All-or-nothing deletion |
| Dec 2026 | 29 Feb birthdays are shown on **28 Feb** in non-leap years | Most common expectation; stays in February |
| Dec 2026 | "Today" is taken from the **time zone saved on Account** (`profiles.time_zone`), not the device or server | Same result on every device and on the server; reminders (Phase 7) will use the same zone |
| Dec 2026 | Gift notes are edited **on the profile** (own section and Server Action `updateGiftNotes`). Add birthday keeps an optional notes field for quick capture; Edit birthday no longer has one | Profile becomes the home for gifts, so AI gift suggestions and structured gift ideas (likely a separate `gift_ideas` table) can grow there without touching the birthday form |

| Dec 2026 | pnpm monorepo: `apps/web` + a single shared package `packages/core` | Shared code is small and pure; one package avoids build and versioning overhead. Split later only if a real need appears |
| Dec 2026 | `@confetti/core` ships TypeScript source with subpath exports (`@confetti/core/dates`), no build step | Turbopack and Metro both compile workspace TypeScript; no stale build output |
| Dec 2026 | Record validation takes plain values (`parsePersonInput`); web reads FormData into it | Web Server Actions and mobile forms give the same messages and limits; the database checks stay the final word |
| Dec 2026 | Database types hand-written in `packages/core/src/database.ts` in the generated format | The original tables predate the migrations and Claude has no database access. Replace with `supabase gen types` output when convenient |
| Dec 2026 | Design tokens live in `packages/core/src/tokens.ts`; `globals.css` repeats them for Tailwind, checked by a test | Tailwind v4 reads CSS, mobile reads TypeScript; a test is simpler than a generator |
| Dec 2026 | Mobile writes will go directly through supabase-js with RLS (Server Actions are web-only), validated with the shared rules first | One backend and one security boundary (RLS) for both apps |

| Dec 2026 | Mobile styling: React Native StyleSheet + theme built on `@confetti/core` tokens | Stable, no extra dependency, native-first; NativeWind's Tailwind v4 support is still a release candidate |
| Dec 2026 | Expo SDK 58; upgrade to SDK 59 once stable | 59 was still a beta; upgrading early keeps Expo Go working |
| Dec 2026 | Custom floating tab bar instead of the system tab bar | Keeps the web app's signature pill nav and coral Add button |
| Dec 2026 | Web dialogs become native sheets; desktop drawers become pushed screens or sheets | Native interaction patterns instead of translated web components |

| Dec 2026 | Mobile verification and reset use emailed codes (`{{ .Token }}`) next to the web links | Works in Expo Go and every mail app without universal links; links can open the app later (needs Apple Developer account) |
| Dec 2026 | Mobile account deletion calls `POST /api/account/delete` on the web app with the user's access token | The secret key stays on the server; reuses the web's deletion code and settings |
| Dec 2026 | Mobile data: one in-memory store (`DataProvider`) refetched after saves, on pull to refresh and on return to the foreground; no offline cache yet | Matches the web's revalidate-after-save model with little code; offline support can be added later without changing screens |
| Dec 2026 | ~~Mobile circle colours: 15 swatches plus a hex code field~~ Replaced in Phase 7.5 | |
| Dec 2026 | Circle colours are one of five palette colours (`packages/core/src/palette.ts`) on web and mobile, enforced by validation and a CHECK; older colours display as the nearest by hue | Each colour has a tint for calendar day fills, and five stay distinct from each other and the neutral fill |
| Dec 2026 | Next up carousel: core `getNextBirthdays` picks everyone on the soonest date; web uses CSS scroll-snap, mobile a snapping horizontal ScrollView; no carousel library | Shared, tested selection; native scrolling keeps vertical page scroll and swipe feel without a dependency |
| Dec 2026 | Adding people to a circle moves them (one circle per person, unchanged); saved as one `update … where id in (…)`, no database function | No schema change; RLS and the composite circle foreign key already enforce ownership |
| 14 Dec 2026 | Buy `nevermissaday.app` before the mobile launch (bought through Vercel, which also hosts its DNS); verify `mail.nevermissaday.app` with Resend for auth and reminder emails; stay on Resend's free plan until usage justifies an upgrade | Lifts the one-inbox email restriction so real users and multi-user testing work; branded sender; free plan is enough for an early project |
| 14 Dec 2026 | Move the web app to `nevermissaday.app` once bought | Branded links in emails; universal links need the app's own domain |
| 14 Dec 2026 | Join the Apple Developer Program, individual enrolment (agreed; not yet enrolled; enrolment type subject to final confirmation) | Native iOS builds, push reminders, universal links and TestFlight all need it; it unblocks Phase 7's deferred iPhone push |
| 14 Dec 2026 | iOS bundle identifier `app.nevermissaday.confetti` (subject to availability and confirmation) | Reverse-domain of the app's own domain; permanent once in App Store Connect |
| 14 Dec 2026 | Defer Google Play and Android publication until the iOS app is stable; keep the code cross-platform | Focus on one store first; avoids rework later |
| Dec 2026 | Calendar marker rules live in core (`getDayMarkers`), tested | One definition of fill, dots and count bubble; the web can adopt it later |
| Dec 2026 | Circles tab has its own stack; circle screens open inside it | Tab bar stays visible with Circles selected, as designed |
| Dec 2026 | Tab bar blur: expo-blur on iOS; Android shows the cream gradient only | Android blur needs a BlurTargetView around the content behind, which a tab bar can't reach across screens |
| Dec 2026 | Mobile birthday date: tap grids for month and day (impossible days disabled) | No picker dependency; faster than wheels for a day-and-month date with an optional year |
| Dec 2026 | Reminders are server-scheduled: Supabase Cron calls `POST /api/reminders/run` every 15 min; reminder_deliveries' unique key prevents duplicates | Always uses current data (deleted birthdays and switched-off reminders are never sent), same settings on every device, email works without a phone. Endpoint rather than Edge Function so the shared tested date rules are reused |
| Dec 2026 | Delivery time in 15-minute steps; up to 6 hours' catch-up; several reminders in one run become one message | Matches the cron interval; a missed run still delivers, never twice; fewer notifications |
| Dec 2026 | Per-person reminders set on the profile; null = follow the default schedule | Changing the schedule still applies to everyone who hasn't chosen otherwise |
| 17 Dec 2026 | iOS builds with EAS Build (cloud, free plan); a development build (`expo-dev-client`) replaces Expo Go day to day; public `EXPO_PUBLIC_*` values stored as EAS environment variables; build numbers counted by EAS (`appVersionSource: remote`) | No Xcode needed; push works; Expo Go's SDK no longer matters. Free plan: 15 iOS builds a month, so builds only for native changes |
| Dec 2026 | Mobile session in SecureStore, chunked | Keychain/Keystore encryption without extra crypto dependencies; sessions exceed the ~2 KB value limit |

## Known issues

- Auth emails from the new sending domain can land in junk (a reset email
  went to junk in Outlook on 17 Dec 2026). Likely the domain's new reputation; marking
  "Not junk" helps. Review in Phase 8 (headers, DMARC policy, wording) if it
  keeps happening.
- Expo patch releases (`expo` 58.1.4, `expo-blur`, `expo-notifications`,
  `expo-router` 58.1.1) are held by pnpm's minimum release age; install them
  once they're old enough, before the TestFlight build.
- "Today" is fixed when the page loads: a tab left open past midnight shows
  yesterday until the next navigation or save.
- Web: the day picker in the birthday form always lists 1–31; impossible
  dates are caught with a message on Save rather than hidden (mobile fades
  and disables them).
- Web hasn't had the Phase 7.5 mobile rework (markers, filter removal,
  search); only the new colours and the palette-limited colour picker.
- Changing the time zone on Account updates "today" on the next page load.
- Time zones on mobile: Hermes has no `Intl.supportedValuesOf`, so the
  zone list falls back to a built-in list (`packages/core/src/timeZoneList.ts`,
  regenerate when the tz database changes). If an engine can't format GMT
  offsets, labels show the city only.
- Mobile: tab screens are placeholders until Phase 6; Add birthday only
  checks details. Tested on iPhone only; Android not yet tried on a device.
- Mobile: if the app is closed between "Create account" and entering the
  code, the pending email is forgotten; logging in again (or Forgot
  password) restarts the flow. Same for an unfinished password reset
  request.
- Mobile: after verifying, the app goes straight to the Calendar (the web
  shows a "You're verified" page).
