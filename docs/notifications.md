# Birthday reminders: architecture proposal (Phase 7)

Status: **approved 10 Dec 2026**, being built in Phase 7.

Owner decisions:
- **Option B, server-scheduled**, with the worker as a **web app endpoint**
  (`POST /api/reminders/run` on Vercel) called by Supabase Cron, rather than a
  Supabase Edge Function. The endpoint reuses the shared, tested date rules in
  `@confetti/core/reminders` and deploys with the web app; an Edge Function
  (Deno) can't import core as written and needs the Supabase CLI to deploy.
- **Email reminders included** (Resend).
- **Apple Developer account: later.** Push is built and wired, but untested
  on iPhone until the account and an EAS development build exist.

## What the product already promises

The web Reminders page and profile (presentational since Phase 2) define the
features:

- A default schedule: **1 week before**, **1 day before**, **on the day**,
  each on or off.
- A **delivery time** (default 09:00), in the user's saved time zone.
- Channels: **push** ("on this device") and **email** ("a morning summary").
- Per-person switches for the same three reminders on each profile.

## Constraints found

- **Expo Go can't receive push notifications** (SDK 53 and later). Push needs
  the app's own build (an EAS development build), and on iPhone that needs a
  **paid Apple Developer account** (£79 / $99 a year). The free Apple ID
  "personal team" can't use the push capability.
- **Local notifications** (scheduled on the phone, no server) still work in
  Expo Go.
- iOS keeps at most **64 pending local notifications** per app.
- Supabase Cron (pg_cron + pg_net) can call an Edge Function on a schedule.
  The free plan includes 500,000 Edge Function invocations a month; every 15
  minutes is about 3,000.
- Expo's push service is free and sends to both APNs (iOS) and FCM (Android).
- Resend (already used for auth email) has a free tier: 100 emails a day,
  3,000 a month, shared with auth emails. Reminders are sent from
  `reminders@mail.nevermissaday.app` (verified 14 Dec 2026).

## Option A: local notifications only

The app works out the next reminders from the birthdays, preferences and
time zone, then schedules them on the phone. It reschedules whenever it opens
or anything changes.

| For | Against |
|---|---|
| Free, no server, works in Expo Go today | Changes made **on the web** reach the phone only when the app is next opened. A birthday deleted on the web still fires until then |
| Works offline | 64-notification cap: with many people the schedule only covers weeks ahead, then goes quiet if the app isn't opened |
| | Each device schedules its own; no email; nothing to stop the same reminder firing twice across devices |

This fails the brief's "no reminders for deleted birthdays or disabled
reminders" whenever an edit happens away from the phone.

## Option B: server-scheduled reminders (recommended)

The database holds the preferences and decides what is due; phones and email
only receive messages.

```
Supabase Cron (every 15 min, pg_cron + pg_net)
  → POST /api/reminders/run on the web app (shared secret)
      reads: preferences, people, time zones, devices   (server-only key)
      works out: reminders due since the last run, per user's time zone
      claims each one in reminder_deliveries (unique: no duplicates)
      sends: Expo Push → each of the user's devices; Resend → email summary
      records the result; removes devices Expo reports as unregistered
```

| For | Against |
|---|---|
| Always uses the **current** data: deleted birthdays, edited dates and turned-off reminders are simply never sent | iPhone push needs the Apple Developer account and an EAS build |
| Preferences stored once, identical on web and every device | More moving parts: an endpoint plus a cron job you set up in Supabase |
| Every signed-in device gets the push; email works with no phone at all | Needs a connection to receive (normal for push) |
| A unique record per reminder prevents duplicates, even if two runs overlap | |
| All free tiers apart from the Apple account, which the App Store (Phase 9) needs anyway | |

### How the brief's requirements are met (Option B)

| Requirement | How |
|---|---|
| Enable/disable, timing, delivery time | `reminder_settings` row per user (RLS: own row only), edited on web and mobile |
| Per-person changes | Nullable override columns on `people`; null = use the default schedule |
| Birthday-day and advance reminders, annual recurrence | Each run asks "whose birthday falls 0, 1 or 7 days after *today in this user's zone*", using the shared core date rules (29 Feb → 28 Feb in non-leap years, as the app shows) |
| Time zones | Due time = delivery time in `profiles.time_zone`; changing the zone or time applies from the next run |
| Changed or deleted birthdays, changed preferences | Read fresh on every run; nothing is pre-scheduled to go stale |
| No duplicates | `reminder_deliveries` unique on (person, birthday date, reminder, channel). The row is claimed before sending, so a retry or overlapping run can't send again |
| Missed runs | A reminder can be sent up to 6 hours late if a run was missed, never twice |
| Multiple devices | `push_devices` table (one row per signed-in device). Removed on sign-out, or when Expo reports the device unregistered |
| Permissions | The app asks when you first turn push on (not at launch), and shows a "turn on in Settings" row if it was denied |
| Content | "Sam's birthday is today 🎉" · "…is tomorrow" · "…is in 1 week — time to sort a gift", with the age when the year is known. Tapping it opens the profile. Several due at once are grouped into one ("3 birthdays today: …") |
| Security | Only the worker uses the server key (already a server-only Vercel variable). Cron authenticates with a secret held in Supabase Vault and Vercel. Tables use RLS like the rest |

### Database changes (additive, with migrations as before)

- `reminder_settings`: user, enabled, week_before, day_before, on_the_day,
  delivery_time, push_enabled, email_enabled, updated_at.
- `people`: three nullable override columns.
- `push_devices`: user, Expo push token (unique), platform, last_seen.
- `reminder_deliveries`: user, person, birthday date, reminder, channel,
  status, sent_at. Old rows pruned after a year.

### Delivery

- **Email**: a morning summary of every reminder due that day, sent at the
  delivery time. Testable immediately, with no Apple account.
- **Push**: built and wired now. It works on your iPhone once there's an EAS
  development build, which needs the Apple Developer account.

## Option C: hybrid (B plus local notifications as a stand-in)

While there's no Apple account, the app would also schedule local
notifications from the server's preferences. **Not recommended**: once push
arrives, the two would duplicate unless the local path is removed again, and
the local path still goes stale when the web changes things.

## How it's built

| Piece | Where |
|---|---|
| Tables, RLS, `register_push_device()` | `supabase/migrations/20261211120000_reminders.sql`; check with `supabase/tests/reminders_rls.sql` |
| Schedule, due times, wording (shared) | `packages/core/src/reminders.ts` |
| Worker | `apps/web/lib/reminders/` (`plan.ts` pure and tested; `run.ts` reads, claims and sends; `send.ts` Expo Push and Resend) |
| Endpoint | `apps/web/app/api/reminders/run/route.ts` |
| Cron job | `supabase/setup/reminders_cron.sql` (run once) |
| Web settings | Reminders page; profile switches (Server Actions `saveReminderSettings`, `updatePersonReminders`) |
| Mobile settings | Reminders tab, delivery-time sheet, profile switches; `apps/mobile/src/notifications/` registers the phone and opens the profile when a reminder is tapped |

Notes:
- Per-person reminders are set on the profile only (web and mobile), like
  gift notes; the Add and Edit birthday forms no longer show the disabled
  placeholder switches.
- A push or email that fails is retried by the next runs (up to 3 attempts
  within the 6-hour window). A run that crashes mid-send leaves the reminder
  marked "sending" and it isn't retried: missing one is preferred over
  sending it twice.
- Several reminders due at once arrive as one message.
- Push tickets are checked for `DeviceNotRegistered` (the device is removed).
  Expo's later delivery receipts aren't checked yet.
- The worker reads every user with a device or email on, each run. Fine for
  thousands of users; batch by user if it grows well beyond that.
- Anyone who knows a phone's push token could register it to their own
  account; tokens are only ever held by that phone and the server.

## Setting it up

Order matters: the migration first (the new web code reads its columns),
then merge, then the cron job.

1. **Migration** (before merging): Supabase → SQL Editor → run
   `supabase/migrations/20261211120000_reminders.sql`. Then run
   `supabase/tests/reminders_rls.sql`; it should say PASSED.
2. **Vercel → Settings → Environment Variables** (Production and Preview):
   - `REMINDERS_CRON_SECRET`: a long random value, at least 32 characters
     (e.g. from `openssl rand -hex 32`). Server-only; never `NEXT_PUBLIC_`.
   - `RESEND_API_KEY`: a Resend API key with sending access (a new key, or
     the one used for auth SMTP). Without it, email reminders are skipped.
   - `REMINDER_EMAIL_FROM`: `Confetti <reminders@mail.nevermissaday.app>`
     (set 14 Dec 2026). If missing, the code falls back to the same
     address.
   - `EXPO_ACCESS_TOKEN` (optional): only if "enhanced push security" is
     turned on in Expo.
3. **Merge** the pull request (deploys the endpoint).
4. **Cron**: Supabase → Database → Extensions → enable `pg_cron` and
   `pg_net`. Then in the SQL Editor run `supabase/setup/reminders_cron.sql`
   with the secret pasted in (don't commit it).
5. **Check**: set a delivery time 15 minutes ahead on the Reminders page,
   turn on Email, and add a birthday for tomorrow. Within 15 minutes of that
   time the email arrives, and `net._http_response` shows status 200.

### Push on iPhone (Phase 7.8, with the Apple Developer account)

Status: **done** (17 Dec 2026): a reminder arrived on the iPhone in the
development build and tapping it opened the person. Individual enrolment,
bundle identifier `app.nevermissaday.confetti`, Expo project
`@dbrowne14/confetti`. The push key (APNs) was created by EAS during the
first build and is stored in EAS; it serves development and TestFlight
builds alike. Apple allows two push keys per account: don't create others.

1. Join the Apple Developer Program.
2. `pnpm --filter @confetti/mobile exec eas init` (creates the EAS project
   and writes its ID into the app config), then `eas build --profile
   development --platform ios`. EAS creates the push key with Apple.
3. Install the build on the phone, open Reminders and turn on Push. The
   phone registers itself; reminders then arrive as notifications.
