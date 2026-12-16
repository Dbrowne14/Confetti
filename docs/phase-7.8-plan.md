# Phase 7.8 — Native iOS builds, push and TestFlight (plan)

Owner request, 14 Dec 2026 (plan update in `ROADMAP.md`). Unblocked 16 Dec
2026: the Apple Developer Program enrolment (individual) was approved.
Phase 7.10 (gift ideas) is paused awaiting approval, so 7.8 comes next.
**Status: plan; all six decisions agreed 16 Dec 2026 as proposed. No
code until the plan is approved.**

Goal: replace Expo Go with Confetti's own iOS builds, turn on push
reminders, open email links straight in the app, and give internal testers
the app through TestFlight.

---

## Decisions (agreed 16 Dec 2026, as proposed)

1. **Bundle identifier:** `app.nevermissaday.confetti` (agreed 14 Dec,
   subject to confirmation). It's **permanent** once the app record exists
   in App Store Connect. Please confirm.
2. **Names:** the name under the icon stays **Confetti**. App Store
   Connect needs a unique app name across the whole store, and "Confetti"
   is probably taken. Proposal: try "Confetti", and if that's taken use
   **"Confetti: Never Miss a Day"**. The name can be changed before
   launch; only the bundle identifier is permanent.
3. **Which email links open the app:** proposal: **only emails requested
   from the app**. The app sends its emails with a new link address,
   `https://nevermissaday.app/auth/open`, and only that path opens the app.
   On the web the same path does exactly what `/auth/confirm` does, so
   when the app isn't installed the link still works in Safari. Someone
   who signs up on the website keeps landing on the website, even on an
   iPhone with the app installed. (The other option: claim `/auth/confirm`
   too, so every Confetti email link opens the app whenever it's installed.)
4. **App icon:** the app still has its Phase 4 icon. Proposal: use the
   burst mark on the page colour now, matching the web's home-screen icon
   (`apps/web/app/apple-icon.tsx`), so testers see the real icon. Or keep
   the current one until Phase 10.
5. **Build service:** EAS Build in Expo's cloud, on the **free plan**. It
   has a monthly build allowance and a slower queue, which is enough for
   this phase. Building on your Mac instead would need Xcode installed.
   No extra dependency either way: the EAS command line runs through
   `pnpm dlx eas-cli`.
   The free plan limits only builds (queue time, monthly count), never the
   app: the installed app runs natively without Expo's servers. The one
   Expo service used in production is the free push relay (the reminder
   worker sends through it to Apple); it could be swapped for sending to
   Apple directly if ever needed.
6. **Version:** the first TestFlight build is version **0.1.0** (as now),
   with build numbers counted by EAS (1, 2, 3…). It becomes 1.0.0 at the
   public release (Phase 10).

Routine choices I'll make myself (tell me if you disagree):
- `eas.json` with three profiles: **development** (dev client, your
  registered iPhone), **preview** (internal install, no dev tools) and
  **production** (App Store/TestFlight).
- `ios.config.usesNonExemptEncryption: false`. The app uses only standard
  HTTPS, so App Store Connect stops asking the export question on every
  upload.
- The app's public settings (`EXPO_PUBLIC_*`) are set as **EAS
  environment variables** for each profile. Cloud builds don't receive the
  local `.env`, because it's git-ignored. They are the same public values
  that already go into the app; no secrets.
- Expo Go keeps working for quick UI checks until the first native-only
  change (universal links) lands; after that, day-to-day testing uses the
  development build.

---

## What the code does today

- `apps/mobile/app.json`: name, `confetti://` scheme, icon and splash,
  plugins (`expo-router`, `expo-font`, `expo-notifications`,
  `expo-splash-screen`). There's **no** `ios.bundleIdentifier`, no EAS
  project ID and no `eas.json`. `/ios` and `/android` are generated, not
  committed, and the ignore rules for signing files (`*.p8`, `*.p12`,
  `*.mobileprovision`) are already there.
- **Push** is built (Phase 7, `docs/notifications.md`):
  `src/notifications/push.ts` registers the phone in `push_devices` once
  push is turned on. It reports `"expo-go"` or `"not-configured"` (no EAS
  project ID) until there's a real build. The server worker already sends
  through Expo's push service. So push needs a build, a project ID and
  Apple's push key (APNs). EAS creates the key; no code change is expected.
- **Email links:** the app asks Supabase for emails whose links go to
  `${EXPO_PUBLIC_WEB_URL}/auth/confirm` (`authEmailRedirect` in
  `src/lib/supabase.ts`). The web route
  (`apps/web/app/auth/confirm/route.ts`) checks the link and picks the
  destination from its type. On the phone, verification and reset use the
  **emailed codes** today; links open the website.
- **Web proxy** (`apps/web/proxy.ts`): runs on every path apart from
  static assets, including `/.well-known/...`. Apple's association file
  has to be left out of it, so it isn't redirected to log-in.

---

## Plan, in order

Each part ends with its own checks and manual test steps, and waits for
your OK before the next.

### Part 1: EAS set-up and a development build

You:
1. App Store Connect: accept the agreements (Business → Agreements). Note
   your **Team ID** (Membership details), which part 3 needs. It isn't a
   secret.
2. Create or use a free Expo account, then log in from the terminal (you
   type it, because it's interactive):
   `! pnpm dlx eas-cli login`
3. On the iPhone: Settings → Privacy & Security → **Developer Mode** on
   (it appears after the first development build is installed).

Me (each command that creates something on Apple or Expo is shown to you
first):
- `app.json`: `ios.bundleIdentifier`, `ios.config.usesNonExemptEncryption`,
  the new icon if decision 4 is agreed. `eas init` writes the project ID.
- `eas.json` with the three profiles; EAS environment variables for each.
- Register the iPhone (`eas device:create`, which gives a link to open on
  the phone) and run the first development build. EAS sets up signing and,
  when asked, **creates the push key**.
- Docs: `docs/mobile.md` (how to build, install and run the dev client)
  and the README.

Checks: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`,
`expo install --check`, `pnpm --filter @confetti/mobile bundle`.

Test: the build installs on your iPhone and runs every screen as in Expo
Go (log in, calendar, add/edit, circles, reminders, account).

### Part 2: Push reminders end to end

Likely no code. Fixes only if testing finds something.
- In the build: Reminders → turn on Push → allow. The phone appears in
  `push_devices`.
- Set the delivery time 15 minutes ahead with a birthday tomorrow. The
  notification arrives, and tapping it opens the person (already wired in
  `PushSetup.tsx`).
- Logging out removes the phone; logging back in registers it again.
- Re-test the known issue "frozen refresh spinner after a quick tab switch"
  in the native build.

### Part 3: Universal links (email links open the app)

Web (a normal PR, merged **before** the app starts using the new path):
- `/.well-known/apple-app-site-association`, served by a route handler as
  JSON, claiming `/auth/open` for `TEAMID.app.nevermissaday.confetti`. The
  Team ID is set in code or as a plain environment variable, and the file is
  left out of the proxy.
- `/auth/open`, sharing its logic with `/auth/confirm` (one function, no
  copy), so links work in Safari when the app isn't installed.

You: Supabase → Auth → URL Configuration → add
`https://nevermissaday.app/auth/open` to **Redirect URLs**.

Mobile (needs a new development build):
- `ios.associatedDomains: ["applinks:nevermissaday.app"]`.
- An `auth/open` route in the app. It checks the link with
  `verifyOtp({ token_hash, type })`, as the web does, and then goes to the
  same places: verified → Calendar, recovery → Choose a new password,
  expired or used → the existing "link invalid" messages. The emailed codes
  stay as the fallback.
- `authEmailRedirect` → `/auth/open`.

Tests: a unit test for the shared link logic (types allowed, destinations).
Manually: sign up and reset a password from the app, and tap the email link
on the iPhone, which opens the app. Do the same from the website, which
stays in Safari (if decision 3 is agreed as proposed). With the app deleted,
the link still works in Safari.

Note: Apple caches the association file, so changes can take a while to
reach phones. Development builds can skip the cache with Apple's developer
mode for associated domains, if needed.

### Part 4: TestFlight (internal testers)

You:
- App Store Connect → Users and Access: add your business partner (free).
  Internal testers must be members of your team.
- Approve each upload. A TestFlight build counts as distribution, so
  nothing is uploaded without your explicit go-ahead.

Me:
- `eas build --profile production --platform ios`, then `eas submit`.
  When asked, EAS creates the App Store Connect app record and an API key
  for uploads, and keeps that key in EAS, never in the repo.
- An internal TestFlight group with you and your partner. Internal
  testing needs no Apple review.

Test: the TestFlight build installs for both of you, push works on it,
and email links open it.

### Part 5: Wrap-up

- `ROADMAP.md`: tick 7.8, record decisions and update the known issues
  (Expo Go's SDK dependency and "push can't be received" are closed);
  `docs/notifications.md` push status; `docs/mobile.md`.

---

## Risks and limitations

- **Permanent choices:** the bundle identifier, and the app record once
  created. Everything else (names, icon, version) can change before launch.
- **Push key limit:** Apple allows only two push keys per account. EAS
  creates one and reuses it; don't create others by hand.
- **Free EAS plan:** queues can be slow at busy times, and there's a
  monthly build allowance. Fine for this phase; check expo.dev/pricing if
  builds become frequent.
- **Development vs TestFlight builds** are separate apps on the phone, as
  far as push goes. Each registers its own token, which `push_devices`
  already handles (one row per device token).
- **Universal links:** some mail apps (e.g. Gmail's in-app browser) open
  links inside themselves rather than handing them to iOS. The emailed
  codes remain the fallback, so nobody is stuck.
- **Not in this phase:** external TestFlight testers (they need Apple's
  beta review and the Phase 8 privacy policy), App Store submission
  (Phase 10), and Android builds and Google Play (deferred; the Android
  bundle keeps being checked).
- **No database changes** are expected in this phase.
