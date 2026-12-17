# Confetti mobile app

The native iOS and Android app in `apps/mobile`: Expo SDK 58 (React Native
0.88), Expo Router, TypeScript. It shares types, logic, validation and design
tokens with the web app through `@confetti/core`, and will use the same
Supabase backend (sign-in arrives in Phase 5).

## Run it on your iPhone (development build)

Since Phase 7.8 the app runs as its own **development build** (Expo's dev
client), not in Expo Go. It's Confetti's own app with its own bundle
identifier, so push notifications work and Expo Go's SDK version no longer
matters.

One-time setup (done 16 Dec 2026 for the owner's iPhone):

1. `pnpm install`, and `apps/mobile/.env` from `.env.example` (as below).
2. Log in to Expo on the Mac: `pnpm dlx eas-cli login` (account
   `dbrowne14`, project `@dbrowne14/confetti`).
3. Register the iPhone: `cd apps/mobile && pnpm dlx eas-cli device:create`,
   open the link on the phone in Safari, then Settings → Profile
   Downloaded → Install.
4. Build: `cd apps/mobile && pnpm dlx eas-cli build --profile development
   --platform ios`. Install it from the build page (Safari on the phone),
   then turn on Settings → Privacy & Security → **Developer Mode**.

Each time:

1. Mac and iPhone on the **same Wi-Fi**; from the repository root:
   `pnpm mobile`.
2. Open **Confetti** on the phone and pick the server under Development
   servers (or Enter URL manually: `http://<Mac's IP>:8081`). Allow local
   network access when asked.
3. Saving a file reloads the app. Shake the phone for the developer menu.

**When a new build is needed:** only for native changes (a new native
package, permissions, `app.json` settings such as the icon or associated
domains, an Expo SDK upgrade). Screen and logic changes load from the Mac.
Run `expo install --check` and the usual checks before every build: the
free plan allows 15 iOS builds a month.

Cloud builds don't see `apps/mobile/.env` (it's git-ignored). The same
public values are stored as EAS environment variables for the development,
preview and production profiles (`pnpm dlx eas-cli env:list`). Change them
there too if they ever change.

**Email links:** emails asked for in the app link to
`https://nevermissaday.app/auth/open`, which opens the app on an iPhone that
has it (universal links; `app/auth/open.tsx`). Apple reads the web's
`/.well-known/apple-app-site-association` through its CDN, so changes to it
take a while to reach phones. Expo Go can't open these links; the website
handles them instead.

## Run it in Expo Go (older set-up)

Still possible for quick UI checks while the app has no native code beyond
Expo Go's. In the terminal running `pnpm mobile`, press `s` to switch to
Expo Go.

One-time setup:

1. On the iPhone, install **Expo Go** from the App Store.
2. On the Mac, from the repository root: `pnpm install`.
3. Create `apps/mobile/.env` from `apps/mobile/.env.example` (the same
   public Supabase URL and publishable key as the web app).
3. Sign in to the same free Expo account on the Mac and in Expo Go (see
   below).

Each time:

1. Connect the Mac and the iPhone to the **same Wi-Fi network**.
2. From the repository root: `pnpm mobile`. A QR code appears in the terminal.
3. Open the iPhone **Camera**, point it at the QR code and tap the
   "Open in Expo Go" banner. The first load takes a little longer.
4. Saving a file reloads the app on the phone. Shake the phone to open the
   developer menu (reload, performance monitor).

Expo Go only opens the project when the **same Expo account** is signed in
on both sides (otherwise it shows "You need to be signed in to Expo Go and
Expo CLI"). One-time, with a free account from https://expo.dev/signup:

- Mac: `pnpm --filter @confetti/mobile exec expo login`
- iPhone: Expo Go → Sign In, same account

Once signed in, the project also appears in Expo Go's list while
`pnpm mobile` is running. If iOS asks to let Expo Go find devices on the
local network, allow it (Settings → Privacy & Security → Local Network).

If the phone can't connect (guest or office Wi-Fi often blocks it), stop
the server and run `pnpm --filter @confetti/mobile exec expo start --tunnel`.
Expo may ask to install its tunnel helper the first time.

Expo Go only runs projects on its own SDK. When Expo releases SDK 59 the App
Store version of Expo Go moves to it and stops opening this project; the
development build isn't affected.

## Structure

```
apps/mobile/
├── app.json                 name, scheme (confetti://), icon, splash
├── assets/                  icon, Android adaptive icon, splash image
├── scripts/generate-icons.py  regenerates the placeholder icon and splash
└── src/
    ├── app/                 routes (Expo Router, file-based)
    │   ├── _layout.tsx      fonts, splash, native stack, error boundary
    │   ├── (tabs)/          Calendar (index), Upcoming, Circles, Reminders;
    │   │                    circles/ has its own stack: index and [id]
    │   ├── add-birthday.tsx page sheet (modal); edit-birthday/[id] too
    │   ├── circle/          new, colour/[id], rename/[id]: page sheets
    │   ├── account/         page sheet with its own stack
    │   ├── day/[date].tsx   half-height sheet, drag to expand
    │   ├── person/[id].tsx  profile, pushed with native back swipe
    │   ├── uncategorised.tsx  people with no circle (pushed)
    │   ├── design.tsx       development-only design preview
    │   └── +not-found.tsx
    ├── components/
    │   ├── ui/              AppText, Button, IconButton, Pill, TextField,
    │   │                    SearchField, FormSection, Card, EmptyState, Screen
    │   ├── navigation/      FloatingTabBar, TabBarBackdrop, StatusBarFill,
    │   │                    TabHeader, SheetHeader, layout (bar sizes)
    │   ├── birthday/        BirthdayRow, UpcomingBirthdayRow, BirthdayForm
    │   ├── calendar/        MonthCalendar, NextUp
    │   ├── circles/         CircleForm, PalettePicker, PeopleList, PeopleInitials
    │   ├── brand/           ConfettiBrand, LogoMark
    │   └── icons/           the web icon set, via react-native-svg
    ├── data/                DataProvider (lists, today, saves), DataState
    ├── theme/               colours/shadows from @confetti/core, fonts,
    │                        type scale, spacing, radii, touch size
    └── dev/samples.ts       sample data for the design preview only
```

## Design and interaction decisions

- **Styling:** React Native `StyleSheet` with the theme in `src/theme`,
  which takes colours, shadows and font families from `@confetti/core`
  tokens. No styling library (chosen over NativeWind, whose Tailwind v4
  support is still a release candidate).
- **Fonts:** Geist (body/UI) and Fraunces SemiBold (titles, wordmark), as on
  the web. Only the six weights used are bundled (Geist 800 is today's date
  on the calendar); the splash screen stays up until they load.
- **Navigation map:**

  | Web | Mobile |
  |---|---|
  | Floating pill nav + coral Add button | Same look, as the native tab bar |
  | Add/Edit birthday dialog | Native page sheet, swipe down to close |
  | Calendar day bottom sheet | Native sheet at half height, expandable |
  | Account page | Native page sheet from the header button |
  | Person profile | Pushed screen, native header and back swipe |
  | Desktop drawers (circle details) | Pushed screens or sheets; no drawers |

- **Touch and text:** every control has a 44pt target; text follows the
  phone's text-size setting (capped so layouts hold); fields use 16pt text
  and native keyboards (number pad for dates).
- **Keyboard:** `Screen` with `keyboard` keeps the focused field visible
  (iOS adjusts the scroll insets, Android pads the view); Next on the
  keyboard moves field to field; dragging the list dismisses the keyboard.
- **Safe areas:** `Screen` pads for the notch/Dynamic Island and the home
  indicator, and leaves room for the floating tab bar on tab screens
  (`getTabBarClearance`). Screens that start under the status bar get a
  page-colour fill with a 16pt fade (`StatusBarFill`), so content scrolls
  under the time cleanly.
- **Tab bar (Phase 7.5):** sand bar 30pt above the screen's bottom edge
  (higher if the system inset needs it), tabs sized to their labels, a
  raised selected pill, a 60pt coral Add button. A 170pt strip behind it
  blurs content on iOS (expo-blur, masked to fade in, washed in cream); on
  Android the strip is the cream wash only. The bar hides while the
  keyboard is up.
- **Calendar (Phase 7.5):** six fixed rows; markers from
  `getDayMarkers` in `@confetti/core/calendar` (tint or neutral fill, dots
  for 1–3 people, count bubble from 4); today solid outline, tapped day
  dashed; every day has a spoken label with the circles.
- **Circles:** five palette colours only (`@confetti/core/palette`). A
  circle card opens its screen inside the Circles tab.
- **Search:** the search button on Upcoming; pull down stays refresh.
- **Status bar:** dark content on Confetti's light background; the app is
  light-mode only for now, as is the web app.
- **Icons and splash:** placeholders drawn from the web mark (ink rounded
  square on the warm background). The new burst mark is used in the header
  only; the app icon needs a drawing pass first (Phase 8).

## Sign-in (Phase 5)

Same Supabase project and accounts as the web: an account made on either
works on both.

- **Client:** `src/lib/supabase.ts`, publishable key only, typed with the
  shared `Database`. Every query is limited by RLS, as on the web.
- **Session storage:** the iOS Keychain / Android Keystore via
  `expo-secure-store` (`src/lib/secureStorage.ts`), split into chunks
  because sessions exceed SecureStore's ~2 KB per value. Stored "this
  device only" and readable after first unlock. Tokens refresh while the
  app is open; the saved session is restored at launch behind the splash.
- **Protected navigation:** `AuthProvider` (`src/auth`) plus
  `Stack.Protected` in `src/app/_layout.tsx`. Signed out: only the
  `(auth)` screens. Signed in: the app. Mid password reset: only
  "Choose a new password" (a flag in SecureStore, like the web's cookie,
  so restarting the app can't skip it).
- **Emails:** verification, reset and "you already have an account"
  emails carry a code alongside the web link (templates in
  `docs/auth-setup.md` step 5). The app asks for the code
  (`verifyOtp`); tapping the link instead finishes in the browser. iOS
  offers the code above the keyboard when it arrives in Mail.
- **Same rules as the web:** shared validation and password rules from
  `@confetti/core`; the same messages; sign-up and reset never reveal
  whether an address has an account; resend cooldown of 60 seconds.
- **Account:** name, email and verification, time zone (this phone's zone
  or a searchable list), change password (signs out other devices), log
  out (this device), delete account.
- **Deleting an account** needs the secret key, which never ships in the
  app. The app calls the web app's `POST /api/account/delete` with the
  user's own access token; the server verifies it, re-checks the
  password and runs the same deletion as the web (data cascades in one
  transaction).

## Birthdays and circles (Phase 6)

- `src/data/DataProvider.tsx` holds the signed-in user's people and circles
  and every save (add, edit, delete, gift notes, circles). Each save checks
  the input with `@confetti/core/validation/records`, writes with supabase-js
  (RLS limits rows to the owner, and updates also filter by `user_id`), then
  refetches both lists. Errors use the web's messages
  (`@confetti/core/errors`).
- Lists also refresh on pull to refresh and when the app returns to the
  foreground, so web changes appear without restarting.
- "Today" comes from the time zone saved on Account, as on the web.
- Sheets close themselves before opening a profile or form (the day sheet),
  so screens never stack inside a half-height sheet.

## Troubleshooting

- `pnpm typecheck` says a route that exists isn't a valid `Href`: the typed
  route list (`.expo/types/router.d.ts`) is regenerated when the dev server
  starts (`pnpm mobile`); `bundle` does not regenerate it.

## Not yet built

- Opening email links directly in the app (universal links): needs the
  Apple Developer account, a native build and the web app's final domain.
  Scheduled for Phase 7.8; codes cover it until then.
- Offline use: the app needs a connection; lists aren't cached between
  launches.
- Push notifications: work in Confetti's own builds (tested on iPhone,
  17 Dec 2026), not in Expo Go. Bundle identifier
  `app.nevermissaday.confetti`.
- Android publication: Google Play registration is deferred until the iOS
  app is stable. Keep the app cross-platform meanwhile (shared core, no
  iOS-only code paths without an Android equivalent, `pnpm --filter
  @confetti/mobile bundle` builds both).
