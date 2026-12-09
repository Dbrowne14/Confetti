# Confetti — Authentication & Account Setup

What has to be configured outside the code for sign-up, verification, password
recovery and account management to work, plus the manual test checklist.

Do the steps in order. Steps 1–4 are needed before local testing of sign-up and
recovery; step 5 is needed before inviting anyone outside the Supabase team.

---

## 1. Database

### 1a. Inspect the current schema (read-only)

Run `supabase/inspect_schema.sql` in **SQL Editor** and share the output. It
lists tables, columns, constraints (including `on delete` behaviour), RLS
policies, triggers, functions, grants, views and storage ownership. It changes
nothing.

### 1b. Apply the profiles migration

Run `supabase/migrations/20261208120000_create_profiles.sql` in **SQL Editor**
(or `supabase db push` if the CLI is linked later). It is additive only:

- creates `public.profiles` (`id`, `display_name`, `time_zone`, timestamps),
  linked to `auth.users` with `on delete cascade`
- enables RLS with owner-only select / insert / update (no delete policy)
- validates `time_zone` against Postgres' IANA list on every write
- adds `on_auth_user_created` to create a profile at sign-up (from any client)
- backfills a profile row for every existing user

Check it worked:

```sql
select count(*) as users, (select count(*) from public.profiles) as profiles
from auth.users;            -- the two numbers should match
```

Until the migration runs, the app still works: Account falls back to the
sign-up name and UTC, but saving the name or time zone will show an error.

### 1c. Cascade user data and lock circles to their owner

Schema review (9 Dec 2026): `people.user_id` and `circles.user_id` reference
`auth.users` with no `on delete` action, `people.circle_id` has no ownership
check, there are no other public tables, no triggers, and no owned Storage
objects. Run, in this order:

1. `supabase/migrations/20261209120000_cascade_user_data.sql`: makes both
   `user_id` foreign keys `on delete cascade` and indexes the foreign-key
   columns. Account deletion depends on this; without it, deleting fails
   safely and nothing is removed.
2. `supabase/migrations/20261209120100_people_circle_ownership.sql`: a person
   can only be put in a circle with the same owner. It stops without changes
   if existing rows break the rule.

### 1d. Check data isolation

You need a second user. Dashboard → Authentication → Users → Add user →
Create new user (tick Auto Confirm). Then, with at least two users, run
`supabase/tests/rls_isolation.sql`. It acts as
one user against the other's rows inside a transaction that is rolled back.
It returns a `result` table: the first row should be
`PASSED: RLS isolation checks passed`, followed by `OK: a person can't be put in
another user's circle`. A `FAILED:` row names the problem. It gives the second
user a temporary circle and birthday to test against; nothing is kept.

---

## 2. Environment variables

| Name | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | already set | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | already set | Browser-safe key |
| `SUPABASE_SECRET_KEY` | **new, server-only** | Deleting the auth user |
| `ACCOUNT_DELETION_ENABLED` | **new, server-only** | `true` once steps 1b–1d are done |

Never add a `NEXT_PUBLIC_` prefix to the secret key. It is only read in
`lib/supabase/admin.ts`, which imports `server-only` so the build fails if a
client component ever imports it.

**Get the key:** Supabase Dashboard → Project Settings → API Keys → Secret keys
→ create one named e.g. `confetti-web` (a dedicated key can be revoked on its
own) → copy.

**Locally:** add to `.env.local` (already git-ignored), then restart `pnpm dev`:

```
SUPABASE_SECRET_KEY=<paste here, not in chat>
ACCOUNT_DELETION_ENABLED=true   # only after steps 1b–1d
```

**Vercel:** Project → Settings → Environment Variables → add
`SUPABASE_SECRET_KEY` for Production and Preview, tick **Sensitive** → redeploy.
Add `ACCOUNT_DELETION_ENABLED=true` the same way once steps 1b–1d are done.

---

## 3. Supabase Auth settings

Dashboard → **Authentication**:

- **Sign In / Providers → Email**
  - Confirm email: **on** (required: unconfirmed users get no session, so they
    can't reach any data)
  - Secure password change: **on**
  - Email OTP expiration: **3600** seconds (the screens say links last 1 hour)
- **URL Configuration**
  - Site URL: `https://confetti-rho-blue.vercel.app`
  - Redirect URLs (add all):
    - `http://localhost:3000/auth/confirm`
    - `https://confetti-rho-blue.vercel.app/auth/confirm`
    - `https://*-<your-vercel-team>.vercel.app/auth/confirm` (preview deploys,
      optional)
- **Rate Limits**: defaults are fine (60 s between signup/recovery emails per
  user, which matches the in-app cooldown).

---

## 4. Email templates

Dashboard → **Authentication → Emails → Templates**. The links must point at
`/auth/confirm` with the token hash (server-side verification). `{{ .RedirectTo }}`
is the `/auth/confirm` URL of whichever site sent the email (local or
production), as long as it is in the Redirect URLs list.

**Confirm signup** — subject `Confirm your Confetti account`:

```html
<h2>Welcome to Confetti</h2>
<p>Tap the button to confirm your email and finish setting up your account.</p>
<p><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email">Confirm email address</a></p>
<p>If you didn't create an account, you can ignore this email.</p>
```

**Reset password** — subject `Reset your Confetti password`:

```html
<h2>Choose a new password</h2>
<p>Tap the button to choose a new password. The link works once and expires in 1 hour.</p>
<p><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=recovery">Reset password</a></p>
<p>If you didn't ask for this, you can ignore this email. Your password won't change.</p>
```

The built-in email service only delivers to members of your Supabase team and
is limited to 2 emails per hour. That is enough for local testing with your own
address; step 5 is needed for anyone else.

---

## 5. Custom SMTP with Resend (before public sign-up)

1. Create a Resend account → **Domains** → add a domain you own (e.g.
   `mail.yourdomain.com`) → add the DNS records it shows (SPF, DKIM, and the
   suggested DMARC) → wait for **Verified**.
2. **API Keys** → create a key with **Sending access** only, restricted to that
   domain.
3. Supabase → **Authentication → Emails → SMTP Settings** → enable custom SMTP:
   - Sender email: `hello@mail.yourdomain.com`, sender name: `Confetti`
   - Host `smtp.resend.com`, port `465`, username `resend`, password = the
     Resend API key
4. Supabase → **Authentication → Rate Limits** → raise "emails sent per hour"
   from the new-SMTP default (30) to a level that suits you.
5. Send yourself a sign-up and a reset email and check they arrive (and not in
   spam).

---

## 6. Manual end-to-end checklist

Use two accounts (A and B) and test on a phone (Safari and/or Chrome) and a
desktop browser. Check 320 px width in browser dev tools.

**Sign up and verification**
- [ ] Sign up with a bad email → error under the field on blur and on submit
- [ ] Password rules tick live; short / no-number password blocks submit
- [ ] Valid sign-up → "Check your inbox" shows the address
- [ ] "Resend email" is disabled with a countdown for 60 s after sign-up; after
      it, resend shows the green banner and restarts the countdown
- [ ] "Change email" returns to the form with name and email kept, password empty
- [ ] Verification link → "You're verified" → Continue → Calendar
- [ ] Opening the same link again → Log in with "That link has expired or was
      already used"
- [ ] Logging in before verifying → "Check your inbox" with a working Resend
- [ ] Signing up with an existing address shows the same "Check your inbox"
- [ ] Account → name and time zone match what was entered/detected

**Log in**
- [ ] Wrong password and unknown email show the same banner; password field red
- [ ] Button shows "Logging in…" with spinner; fields locked
- [ ] Show/Hide toggles; Return/Go on the keyboard submits
- [ ] Signed in → visiting /login, /signup goes to Calendar
- [ ] Session survives closing and reopening the browser

**Password recovery**
- [ ] "Forgot password?" prefills the email typed on Log in
- [ ] Known and unknown emails both show the same "Check your inbox"
- [ ] Reset link → "Choose a new password" (no back button)
- [ ] While on that screen, typing `/`, `/account` etc. in the address bar
      returns to "Choose a new password"
- [ ] Mismatched confirmation → "Passwords don't match."
- [ ] Update → "Password updated"; a second browser signed in as the same user
      is signed out once its access token next refreshes (up to 1 hour)
- [ ] Old / used / expired link → "This link has expired" → "Send a new link"

**Account**
- [ ] Avatar at top right on phones and next to "+ Add birthday" on desktop
- [ ] Phone: Account has its own back bar and no tab bar; Back returns
- [ ] Edit name (sheet on phone, modal on desktop) → toast, header initials update
- [ ] Time zone picker usable at 320 px; saving updates the row label
- [ ] Change password: button disabled until all rules pass and confirmation
      matches; wrong current password → "That's not your current password.";
      success → back to Account with "Password updated" toast; other sessions
      signed out
- [ ] Escape / ✕ / backdrop close the desktop modals; browser Back closes panels
- [ ] Log out → Log in; Back button doesn't show app data

**Delete account** (only after `ACCOUNT_DELETION_ENABLED=true`)
- [ ] Counts match the user's birthdays and circles
- [ ] Button disabled until a password is entered; wrong password → field error
- [ ] While deleting: spinner, sheet/modal can't be closed
- [ ] Success → Log in with "Your account and all its data have been deleted."
- [ ] Logging in again with that account fails; B's data is untouched
- [ ] In Supabase: no `auth.users`, `profiles`, `people` or `circles` rows left
      for the deleted user ID

**Isolation and regression**
- [ ] A never sees B's birthdays or circles on Calendar, Upcoming, Circles
- [ ] Add / edit / delete birthday and circle still work for both accounts
- [ ] Reminders page unchanged

---

## Known limitations (accepted for this phase)

- **Abandoned unconfirmed accounts:** "Change email" during verification starts
  a new sign-up; the first, unconfirmed `auth.users` row stays. It can't sign
  in or hold data. Future: periodic cleanup of unconfirmed users older than N
  days.
- **Recovery sessions:** a reset link signs the user in. The app keeps them on
  "Choose a new password" (a `confetti_recovery` cookie plus the proxy) until
  they finish or the session ends. This is a guard against accidental bypass,
  not a security boundary: Supabase itself lets any valid session set a new
  password.
- **Signing out other devices:** other devices lose access when their access
  token next refreshes (up to the JWT expiry, 1 hour by default).
- **Email address changes** are out of scope; Email is read-only on Account.
- **"Open email app"** is mobile-native only and is not shown on the web.
- **Keyboard-open sheet (E6):** the web can't reliably detect the on-screen
  keyboard, so the delete sheet scrolls instead of collapsing its list.
