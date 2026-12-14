# Confetti — Authentication & Account Setup

What has to be configured outside the code for sign-up, verification, password
recovery and account management to work, plus the manual test checklist.

Do the steps in order. Steps 1–5 are needed before testing sign-up and
recovery. Until a domain is verified (step 4b), auth emails only reach one
address: see "Temporary email restrictions".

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
`apps/web/lib/supabase/admin.ts`, which imports `server-only` so the build fails if a
client component ever imports it.

**Get the key:** Supabase Dashboard → Project Settings → API Keys → Secret keys
→ create one named e.g. `confetti-web` (a dedicated key can be revoked on its
own) → copy.

**Locally:** add to `apps/web/.env.local` (already git-ignored), then restart `pnpm dev`:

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
  - Site URL: `https://nevermissaday.app` (was the `vercel.app` address
    until 14 Dec 2026; see 4c)
  - Redirect URLs (add all):
    - `http://localhost:3000/auth/confirm`
    - `https://nevermissaday.app/auth/confirm`
    - `https://confetti-rho-blue.vercel.app/auth/confirm` (old address, kept
      while it still serves the app)
    - `https://*-<your-vercel-team>.vercel.app/auth/confirm` (preview deploys,
      optional)
- **Rate Limits**: defaults are fine (60 s between signup/recovery emails per
  user, which matches the in-app cooldown).

---

## 4. Custom SMTP with Resend

Do this before the templates (step 5). On free-plan projects created since
June 2026, the auth email templates can only be edited while a custom SMTP
provider is configured. The default templates don't link to `/auth/confirm`
with a token hash, so the app's links won't work with them.

Supabase sends every auth email itself; the app never talks to Resend. The
sender address and API key live only in Supabase's SMTP settings, so changing
them later is configuration, not code.

### 4a. Now: Resend's test sender (no domain)

1. Create a Resend account using the inbox you'll test with (see
   "Temporary email restrictions" below for which address to choose).
2. Resend → **API Keys** → create a key named e.g. `supabase-auth-test`,
   permission **Sending access**, domain **All domains** (there's no domain to
   pick yet). Copy it; don't paste it anywhere else.
3. Supabase → **Authentication → Emails → SMTP Settings** → enable custom SMTP:
   - Sender email: `onboarding@resend.dev`
   - Sender name: `Confetti`
   - Host: `smtp.resend.com`
   - Port: `465`
   - Username: `resend`
   - Password: the Resend API key
4. Supabase → **Authentication → Rate Limits**: the email limit for custom
   SMTP defaults to 30 per hour. Leave it; Resend's free plan allows 100 per day
   and 3,000 per month.
5. Check delivery: log out, use **Forgot password?** with the Resend account's
   address, and confirm the email arrives (check spam: the shared
   `resend.dev` sender is more likely to be filtered).

### 4b. Your own domain (Phase 7.7; configuration only)

**Status: domain bought, sending not set up.** `nevermissaday.app` was
bought through Vercel on 14 Dec 2026, so Vercel is the registrar and DNS
host. Email is sent from the subdomain `mail.nevermissaday.app`, staying on
Resend's free plan (one domain, 100 emails a day, shared with reminder
emails) until usage justifies an upgrade. Until it's verified, 4a stays in
force.

1. Resend → **Domains** → **Add domain** → `mail.nevermissaday.app` (pick
   the region nearest your users). Resend can add the records to Vercel
   itself (automatic setup); this was used on 14 Dec 2026, in the EU
   (Ireland) region, and created:
   - CNAME `send.mail` → `send.forge.rmta.net` (bounces and SPF)
   - CNAME `rsend.mail` → `rsend-euw1.forge.rmta.net` (the same, EU region)
   - TXT `resend._domainkey.mail` → the DKIM public key (`p=…`)
   Check that every name ends in `.mail`: the automatic setup once added the
   root domain instead, which had to be deleted and redone. A DMARC record
   is optional (added later for deliverability). To add records by hand
   instead, in Vercel → **Domains** → `nevermissaday.app` → **DNS Records**,
   add each one with **Add**:
   - Type: as Resend shows (CNAME, MX or TXT).
   - Name: the host Resend shows **without** `.nevermissaday.app` on the
     end (Vercel adds it). E.g. a Resend name of
     `resend._domainkey.mail.nevermissaday.app` is entered as
     `resend._domainkey.mail`; if Resend already shows the short form, use
     it as is.
   - Value: copied exactly from Resend; for MX, also the priority.
   - TTL: leave the default.
   Back in Resend → **Verify DNS records**; wait for **Verified** (often
   minutes; can take longer).
2. Resend → **API Keys** → create a new key, **Sending access**, restricted to
   that domain.
3. Supabase → **SMTP Settings** → change only:
   - Sender email: `hello@mail.nevermissaday.app`
   - Password: the new key
   Host, port, username and the templates stay as they are.
4. Resend → delete the old `supabase-auth-test` key.
   Also set `REMINDER_EMAIL_FROM` in Vercel (see `docs/notifications.md`)
   so reminder emails use the new domain too.
5. Supabase → **Rate Limits** → raise the email limit if needed.
6. Send a sign-up and a reset email to an address that isn't the Resend
   account's, and check they arrive outside spam.

No app code or template changes are needed. Links in emails are built from the
site the request came from (`{{ .RedirectTo }}`), not from the email domain.

### 4c. The web app on `nevermissaday.app` (Phase 7.7)

**Status: done (14 Dec 2026).** The web app is served at
`https://nevermissaday.app`; `www` redirects to it; the old `vercel.app`
address still works. Also configuration only:

1. Vercel → the Confetti project → **Settings** → **Domains** → add
   `nevermissaday.app`, and `www.nevermissaday.app` set to redirect to it.
   Because Vercel hosts the DNS, it adds the records itself; wait until both
   show as valid. (`.app` domains are HTTPS-only; Vercel issues the
   certificate.)
   **Check which one is primary.** Vercel's default makes `www` the main
   address and redirects the root to it. It must be the other way round:
   `nevermissaday.app` connected to Production, `www.nevermissaday.app`
   redirecting (308) to it. Otherwise users end up on `www`, auth emails are
   requested with `redirect_to=https://www.nevermissaday.app/auth/confirm`,
   which isn't in Supabase's Redirect URLs, and Supabase falls back to the
   Site URL: the link opens the home page, which sends you to Log in (seen
   on 14 Dec 2026). Supabase → Logs → Auth shows the `redirect_to` of each
   request.
2. Supabase → **URL Configuration** (section 3):
   - Site URL: `https://nevermissaday.app`
   - Add the Redirect URL `https://nevermissaday.app/auth/confirm`. Keep the
     `confetti-rho-blue.vercel.app` entries until the switch is checked.
3. Mobile: set `EXPO_PUBLIC_WEB_URL=https://nevermissaday.app` in
   `apps/mobile/.env` (and in EAS later), so account deletion and email
   links use the new address.
4. Check sign-up, verification and reset on the new address, then decide
   whether to remove the old Redirect URLs.

Keep custom SMTP switched on. Switching it off returns the project to the
built-in sender, which locks the templates again.

---

## 5. Email templates

Dashboard → **Authentication → Emails → Templates** (editable once step 4 is
done). The links must point at `/auth/confirm` with the token hash
(server-side verification, works on any device). `{{ .RedirectTo }}` is the
`/auth/confirm` URL of whichever site sent the email (local or production), as
long as it is in the Redirect URLs list. Emails requested from the phone app
use the production site's link.

Each email also carries a one-time code (`{{ .Token }}`) for the phone app,
where people type it instead of tapping the link (added in Phase 5; the
links are unchanged). The code and the link expire together (1 hour by
default) and either one works once.

**Confirm signup** — subject `Confirm your Confetti account`:

```html
<h2>Welcome to Confetti</h2>
<p>Tap the button to confirm your email and finish setting up your account.</p>
<p><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email">Confirm email address</a></p>
<p>Using the Confetti app? Enter this code instead: <strong>{{ .Token }}</strong></p>
<p>If you didn't create an account, you can ignore this email.</p>
```

**Reset password** — subject `Reset your Confetti password`:

```html
<h2>Choose a new password</h2>
<p>Tap the button to choose a new password. The link works once and expires in 1 hour.</p>
<p><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=recovery">Reset password</a></p>
<p>Using the Confetti app? Enter this code instead: <strong>{{ .Token }}</strong></p>
<p>If you didn't ask for this, you can ignore this email. Your password won't change.</p>
```

**Magic Link** — subject `You already have a Confetti account`. The app only
uses this email when someone signs up with an address that already has a
verified account, so they always get an email without the sign-up screen
revealing that the account exists. Its link (web) or code (app) logs them
in.

```html
<h2>You already have a Confetti account</h2>
<p>Someone tried to create a Confetti account with this email address. You already have one, so there's nothing new to set up.</p>
<p><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=magiclink">Log in to Confetti</a></p>
<p>Using the Confetti app? Enter this code to log in: <strong>{{ .Token }}</strong></p>
<p>The link works once and expires in 1 hour. Forgotten your password? Use "Forgot password?" on the Log in screen.</p>
<p>If this wasn't you, you can ignore this email. Your account hasn't changed.</p>
```

---

## Temporary email restrictions (until a domain is verified)

With `onboarding@resend.dev` as the sender, Resend only delivers to **the
email address of the Resend account**. Every other address is rejected by
Resend. This affects only auth emails; everything else in the app works for
any account.

What you'll see for any other address:

| Flow | What happens |
|---|---|
| Sign up (new address) | Supabase reports an email-sending error; the form shows "We couldn't create your account just now." If an unconfirmed user appears under Authentication → Users anyway, delete it. |
| Sign up (address with an account) | Shows "Check your inbox" as designed, but the "You already have a Confetti account" email doesn't arrive. |
| Resend verification email | Shows "Sent again" as designed (it doesn't reveal send failures), but nothing arrives. |
| Forgot password | Shows "Check your inbox" as designed (it never reveals whether an account exists), but nothing arrives. The server log shows the send error. |
| Log in, Account, change password, log out, delete account | Unaffected (no email involved). |

These are delivery restrictions, not app bugs. They disappear once step 4b is
done.

**Testing with more than one account**

- **Choose the Resend inbox carefully.** All email flows (sign up, verify,
  resend, recovery) can only be tested with that one address, which usually
  means deleting and re-creating that account between runs. Don't use the
  address of your real Confetti account (the one with your actual birthdays),
  or re-testing sign-up would mean deleting your real data. Use a separate
  inbox you own for the Resend account and for email testing.
- **Second and third accounts** (data isolation, Account screens, delete
  account): create them in Supabase → **Authentication → Users → Add user →
  Create new user**, with a password and **Auto Confirm User** ticked. No email
  is sent. Log in with them normally.
- **Not testable for those extra accounts until the domain is verified:**
  receiving the verification email, the resend cooldown with real delivery,
  and receiving a reset link. Test these with the Resend inbox only.
- Sign-ups for the same address must be at least 60 s apart (Supabase's
  per-user email cooldown), and all tests share the 100-per-day Resend limit.

---

## 6. Manual end-to-end checklist

Use two accounts (A and B) and test on a phone (Safari and/or Chrome) and a
desktop browser. Check 320 px width in browser dev tools. Until step 4b is
done, run the email steps with the Resend inbox only and create B in the
dashboard (see "Temporary email restrictions").

**Sign up and verification**
- [x] Sign up with a bad email → error under the field on blur and on submit
- [x] Password rules tick live; short / no-number password blocks submit
- [x] Valid sign-up → "Check your inbox" shows the address
- [x] "Resend email" is disabled with a countdown for 60 s after sign-up; after
      it, resend shows the green banner and restarts the countdown
- [x] "Change email" returns to the form with name and email kept, password empty
- [x] Verification link → "You're verified" → Continue → Calendar
- [x] Opening the same link again → Log in with "That link has expired or was
      already used"
- [x] Logging in before verifying → "Check your inbox" with a working Resend
- [x] Signing up with an address that already has a verified account shows the
      same "Check your inbox", and that inbox gets "You already have a Confetti
      account"; its link logs in and opens Calendar. After 60 s, "Resend email"
      sends that email again (not a verification email)
- [x] Signing up again with an address that was never verified sends the
      verification email again
- [x] Account → name and time zone match what was entered/detected

**Log in**
- [x] Wrong password and unknown email show the same banner; password field red
- [x] Button shows "Logging in…" with spinner; fields locked
- [x] Show/Hide toggles; Return/Go on the keyboard submits
- [x] Signed in → visiting /login, /signup goes to Calendar
- [x] Session survives closing and reopening the browser

**Password recovery**
- [x] "Forgot password?" prefills the email typed on Log in
- [x] Known and unknown emails both show the same "Check your inbox"
- [x] Reset link → "Choose a new password" (no back button)
- [x] While on that screen, typing `/`, `/account` etc. in the address bar
      returns to "Choose a new password"
- [x] Mismatched confirmation → "Passwords don't match."
- [x] Update → "Password updated"; a second browser signed in as the same user
      is signed out once its access token next refreshes (up to 1 hour)
- [x] Old / used / expired link → "This link has expired" → "Send a new link"

**Account**
- [x] Avatar at top right on phones and next to "+ Add birthday" on desktop
- [x] Phone: Account has its own back bar and no tab bar; Back returns
- [x] Edit name (sheet on phone, modal on desktop) → toast, header initials update
- [x] Time zone picker usable at 320 px; saving updates the row label
- [x] Change password: button disabled until all rules pass and confirmation
      matches; wrong current password → "That's not your current password.";
      success → back to Account with "Password updated" toast; other sessions
      signed out
- [x] Escape / ✕ / backdrop close the desktop modals; browser Back closes panels
- [x] Log out → Log in; Back button doesn't show app data

**Delete account** (only after `ACCOUNT_DELETION_ENABLED=true`)
- [x] Counts match the user's birthdays and circles
- [x] Button disabled until a password is entered; wrong password → field error
- [x] While deleting: spinner, sheet/modal can't be closed
- [x] Success → Log in with "Your account and all its data have been deleted."
- [x] Logging in again with that account fails; B's data is untouched
- [x] In Supabase: no `auth.users`, `profiles`, `people` or `circles` rows left
      for the deleted user ID

**Isolation and regression**
- [x] A never sees B's birthdays or circles on Calendar, Upcoming, Circles
- [x] Add / edit / delete birthday and circle still work for both accounts
- [x] Reminders page unchanged

---

## Known limitations (accepted for this phase)

- **Signing up with an existing address:** the screen never says "account
  already exists" (that would let anyone check whether an email uses
  Confetti). Instead the owner gets a "You already have a Confetti account"
  email with a login link. Anyone who types your address into Sign up causes
  that email, just as with "Forgot password?". The extra email request makes
  that sign-up slightly slower, a timing difference that's hard to
  exploit given network noise and Supabase's sign-up rate limits.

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
