All five phases are built and committed on feature/auth-account, nothing has been pushed or deployed, and nothing has been tested against your live Supabase project. I have no login for it and can't apply SQL, so the screens that need a session (Account, the header avatar, the change-password screen) were checked with sample data in a temporary page I've since deleted. Account deletion is built but switched off until we've reviewed the schema together. Typecheck passes, the production build passes, 23 unit tests pass, and lint has no errors (5 warnings that were already there).

Before anything else: run this in the SQL Editor

Run supabase/inspect_schema.sql and send me the output. It only reads the schema and changes nothing.

It tells me whether people and circles delete with the user, what the RLS policies are, and whether any Storage files would block deleting a user. Once I've seen it, we can switch account deletion on.

What's implemented

- Log in: keeps the existing layout and adds Forgot password, Show/Hide and the Sign up link. Wrong details show one message whether or not the email exists, and the button shows "Logging in…" while the fields are locked. It now runs on the server, like your other actions.
- Sign up and verification:
  - Create account with live password rules, and errors on blur and on submit.
  - "Check your inbox" with Resend and a 60-second countdown.
  - Change email keeps the name and email, but not the password.
  - The link in the email is checked on the server at /auth/confirm, then shows "You're verified".
- Password recovery:
  - The "sent" screen reads the same whether or not the account exists.
  - Choose a new password, then other devices are signed out and this one stays signed in.
  - An expired or used link shows "This link has expired" with "Send a new link".
  - While someone is on a reset, the app sends them back to "Choose a new password" until they finish.
- Account:
  - The avatar is added once in the shared header: top right on phones, next to "+ Add birthday" on desktop
  - On phones Account is its own screen with a back button and no tab bar.
  - Name and time zone are edited in a bottom sheet on phones and a modal on desktop. The time zone picker is the phone's own list of real time zones.
  - Email is read-only and shows a Verified pill.
  - Change password shows a "Password updated" message and signs out your other devices.
  - Log out signs out this device only.
- Delete account: shows your real birthday and circle counts and asks for the password again.
  - The user is always worked out from the session, never from anything the browser sends.
  - It deletes the person's birthdays and circles, then the login itself.
  - It stays off until ACCOUNT_DELETION_ENABLED=true is set.

Decisions I made

- Fix to the existing proxy: it now applies the no-cache headers Supabase supplies, so a CDN can't serve onone else.
- Fonts and colours: Fraunces, Geist and your existing colours are unchanged. I added four colours (placeholder, settings group, success, error text). Sizes and spacing follow the handoff.
- Profiles table: one row per user, created automatically when anyone signs up, from web or the future mobile app. Each user can only see and edit their own row, and the database rejects time zones that don't exist.
- New packages: vitest (for tests) and server-only, which makes the build fail if the secret key code is ever pulled into the browser. I confirmed the secret key code isn't in any browser files.

Differences from the design

- Change password on desktop: the modal has a ✕ as well as Escape.
- E6 (keyboard open on the delete sheet): the sheet scrolls instead of hiding the list, because a web page can't reliably tell when the on-screen keyboard is open.
- "Last changed" and "Open email app": removed, as agreed.
- Expired verification link: the design had no screen for this, so it goes to Log in with an error message. Logging in from there leads to "Check your inbox", where they can resend.

What you need to do

Every step is written out in docs/auth-setup.md:
1. Database:
   - Apply supabase/migrations/20261208120000_create_profiles.sql. It only adds things and creates a profile row for your existing users.
   - Then run supabase/tests/rls_isolation.sql with two users. It checks one user can't see or change the other's data, and undoes everything it does.
2. Environment variables:
   - Add SUPABASE_SECRET_KEY to .env.local and to Vercel (marked Sensitive).
   - Leave ACCOUNT_DELETION_ENABLED unset for now.
3. Supabase dashboard:
   - Confirm email: on.
   - Secure password change: on.
   - Email link expiry: 3600 seconds.
   - Add /auth/confirm for both localhost and production to the allowed redirect URLs.
4. Email templates and Resend: paste the two email templates from the doc, then set up Resend as the email one. Supabase's built-in email only reaches your own team, at 2 emails an hour.
5. Testing: work through the manual checklist in the doc, using two accounts, on a phone and on desktop.

Outstanding issues

- Possible existing gap, not touched: a person may be able to be put in another user's circle. The isolation script reports this rather than failing on it.
- Partial deletion: if account deletion fails halfway, the birthdays may already be gone while the login stinishes it.
- Signing out other devices takes effect when their session next refreshes, which can take up to an hour by default.
- Abandoned sign-ups: a sign-up the person abandons after "Change email" leaves an unconfirmed user behind.data, and it's noted in the doc for later.
- Not committed: docs/design_handoff_auth_account/ is untracked and left as you had it.