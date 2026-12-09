# Handoff: Confetti — Authentication & Account

## Overview
Confetti is a mobile-first birthday calendar. This pack covers every authentication and account-management screen: Log in (with three additions), Create account, Email verification, Forgot / Reset password, Account settings, Change password and Delete account. Mobile is the primary target (Expo / React Native to follow); desktop web is an adaptation.

## About the design files
The HTML files here are **design references**, not production code. Recreate them in the target stack (Next.js + TypeScript for web now, Expo / React Native later) using its own components and patterns. Do not ship the HTML.

- `Confetti Auth - Account.dc.html` — open in a browser (keep `support.js` beside it). A pan/zoom canvas with every screen, each labelled with an ID (A1, B2, …) and a note on behaviour.
- `reference/existing-login.jpeg` — the current login screen. The new designs must match it.
- `reference/Confetti App.dc.html` — the working app prototype, for the authenticated layout (web top bar, mobile pushed screens, toast style).

## Fidelity
**High fidelity.** Colours, type, spacing, radii and copy are final. Recreate them exactly.

## Design tokens
**Colours**
| Token | Hex | Use |
|---|---|---|
| ink | `#3B2419` | Headings, body text, primary button, focus border |
| bg | `#F6EFE2` | Page background behind the desktop card |
| surface | `#FCF7F0` | Auth card, mobile auth screen, inputs, sheets, modals |
| app-bg | `#F2E8D5` (mobile) / `#F6EFE3` (web) | Authenticated screens |
| group | `#FBF3E8` | Settings row groups |
| line | `#E8DCCB` | Input border (rest) |
| muted | `#7D7168` | Labels, subtitles, secondary text |
| placeholder | `#A39789` | Input placeholder |
| coral (logo) | `#EE836A` | Logo mark |
| coral (action) | `#F5866B` | Web "+ Add birthday" |
| danger | `#B23E26` | Errors, destructive button, Delete account link |
| error tint | bg `rgba(178,62,38,.08)`, border `rgba(178,62,38,.2)`, text `#7E2A18` | Error banner |
| success tint | bg `rgba(181,214,170,.4)`, border `rgba(110,158,106,.3)` | Success banner |
| Confetti pastels | pink `#F2B8CB`, blue `#A9C4E4`, yellow `#F0CF7E`, green `#B5D6AA`, lilac `#CDBBF0`, coral `#F2A08A` | Decorative pieces, status seals, avatar |

**Type**
- Newsreader 600 (serif): wordmark 46/1, screen titles 30/1.1, account name 24, sheet title 26, nav title 20, web page title 42.
- Figtree (sans): input text 16/500 (must stay ≥16px for iOS), body/subtitle 15.5/1.5 at 400, button 16/700, label 11.5/600 uppercase with 0.14em tracking, links 13.5–15/700 underlined (offset 3px, colour `rgba(59,36,25,.3)`), helper 12.5–13.

**Sizes and radii**
- Input: height 52, radius 14, border 1.5px, padding 0 12 0 16.
- Button: height 52, radius 14. Primary shadow `0 8px 18px rgba(59,36,25,.16)`.
- Minimum touch target 44 × 44 (back button, Show/Hide, text links).
- Desktop auth card: width 420, radius 28, padding 40/40/28, border `1px #EBE1D2`, shadow `0 22px 48px rgba(59,36,25,.08)`.
- Mobile: 24px side padding. 47px status bar + 34px home-indicator safe areas.
- Settings group radius 18, row min-height 58. Sheets: top radius 28. Modals: radius 24, width 460.
- Vertical rhythm: 18px between fields, 28px between header and form (34 on Log in).

## Shared components
- **Logo mark**: rounded square (radius 30% of size) in `#EE836A`, rotated −8°. 24px on Log in, 20px elsewhere.
- **Confetti**: small pastel shapes (12px square at 8°, 10px dot, 16×8 pill at −20° / 30°, 11px diamond). Desktop: around the outside of the card, as in the reference. Mobile: only in the side margins, never over text or controls. Purely decorative (`aria-hidden`).
- **Status seal** (inbox / success / expired): 96px pastel circle with an ink glyph (envelope, tick, lock) and six confetti pieces around it.
- **Password field**: "Show" / "Hide" text toggle inside the right of the field. On RN, map it to `secureTextEntry`.
- **Password rules**: live checklist under the new-password field. Met = filled green 18px circle with ✓; unmet = outlined circle and muted text.
- **Banner**: 12px radius, 8px status dot, 14px text. Used for form-level errors and confirmations.
- **Toast**: ink pill with a green dot, 3s. Top on mobile, bottom-centre on web.

## Screens
IDs match the canvas.

**A · Log in** (existing screen; keep its layout)
- A1: the screenshot plus three additions:
  - "Forgot password?" on the right of the PASSWORD label row.
  - Show/Hide inside the password field.
  - "Don't have an account? **Sign up**" at the foot.
  - Copy: "Welcome back. Let's see who's celebrating."
- A2, wrong details: error banner above the fields: "That email and password don't match. Try again or reset your password." The password field gets an error border. Don't reveal whether the email exists.
- A3, loading: spinner plus "Logging in…" on the button; fields locked.
- A4: the same layout on a 320 × 568 screen.

**B · Create account and verify email**
- B1, Create account: fields "Your name", "Email", "Password" (with rules "At least 8 characters", "Includes a number"). Button "Create account". Small terms line. Foot: "Already have an account? **Log in**". Back button.
- B2, errors: shown on blur and on submit, under the field. Example: "Enter a full email address, like name@example.com."
- B3, Check your inbox: blue seal. "We sent a verification link to **{email}**." Buttons "Open email app" (mobile only) and "Resend email" (secondary). Foot: "Wrong address? **Change email**".
- B4, verified: green seal, "You're verified", "Continue to Confetti" → Calendar.

**C · Forgot and reset password**
- C1, Reset your password: email (prefilled from Log in), "Send reset link". Foot: "Remembered it? **Back to log in**".
- C2, sent: yellow seal. Neutral copy ("If there's an account for … a reset link is on its way. It expires in 1 hour."). Open email app / Resend link.
- C3, Choose a new password: new + confirm, with rules. "Update password". No back button.
- C4, Password updated: green seal. Signs out other sessions and keeps this one signed in. "Continue to Confetti".

**D · Account** (authenticated)
- Entry point: avatar on the right of the web top bar. On mobile, a small avatar button at the top of Calendar (placement to confirm with design).
- D1, Account: profile block (60px pink avatar with initials, name, email), then three groups:
  - Profile: Name, and Email with a "Verified" pill.
  - Security: Change password.
  - Region: Time zone, with helper "Reminders are sent at your chosen time in this time zone."

  Then a secondary "Log out" button and a red "Delete account" text button. Mobile: pushed screen with a back button and no tab bar.
- D2, Change password: Current, New (rules: 8+, number, different from current) and Confirm. "Update password" stays disabled until everything is valid. Link "Forgot your current password?" → C1.
- D3: on success, return to Account with the toast "Password updated".
- D4, Delete account: bottom sheet (mobile) or modal (web). Title "Delete your account?". It lists what will be deleted (counts come from the user's data), followed by "This can't be undone." A password field confirms. The red "Delete account" button is disabled until a password is entered. A ghost "Cancel" closes it.

**E · States**
- E1: resend success banner plus a 60s cooldown ("Resend in 0:42", disabled).
- E2: expired or used reset link, with a pink seal and "Send a new link".
- E3: "Passwords don't match."
- E4: "That's not your current password."
- E5/E6, keyboard open: the primary button stays directly under the last field (never pinned to the bottom), so it stays above the keyboard. The delete sheet rises with the keyboard and hides the list. Use `KeyboardAvoidingView` / `keyboardShouldPersistTaps="handled"` in RN. The keyboard return key submits.
- E7: deleting in progress. Spinner on the button; the sheet can't be dismissed.
- E8: after deletion, back to Log in with the success banner "Your account and all its data have been deleted."

**F · Desktop auth**: the same content inside the existing 420px card, centred on `#F6EFE2` with confetti around it. "Open email app" and back buttons are dropped; the foot link takes over.
**G · Desktop account**: the web app top bar (wordmark, tab pill, "+ Add birthday", avatar). Account is a 560px column. Change password and Delete are centred modals; Escape closes them (not while deleting).

## Interactions and validation
- **Email**: trim; basic `name@domain.tld` check on blur.
- **Password**: ≥ 8 characters and one number. Confirm must match. New ≠ current.
- **Errors**: field errors appear on blur after the first edit, and on submit. Server errors show in a banner (login) or under the relevant field.
- **Loading**: disable the form; spinner plus present-tense label ("Creating account…", "Sending…", "Updating…", "Deleting…").
- **Resend**: 60s cooldown with a visible countdown.
- **Reset links**: expire after 1h and work once. Expired links show E2.
- **Forgot password**: always shows C2, so no account enumeration.
- **After a password change or reset**: revoke other sessions.
- **Deep links**: verification and reset links open the app if installed (universal links / Expo Linking), otherwise web.
- **No hover-only behaviour**: every affordance is visible at rest.

## Routes (web suggestion)
`/login`, `/signup`, `/verify` (check inbox), `/verify/[token]` → verified, `/forgot`, `/forgot/sent`, `/reset/[token]`, `/reset/done`, `/account`. Change password and Delete account are modals over `/account` on web and stack screens / sheets on mobile.

## Assets
No image assets. The logo mark, confetti, seals and glyphs are simple CSS shapes, as described above. Fonts: Newsreader and Figtree (Google Fonts).

## Files
- `Confetti Auth - Account.dc.html` — every screen and state (open in a browser with `support.js` beside it).
- `support.js` — runtime needed to open the HTML file.
- `reference/existing-login.jpeg` — the current login.
- `reference/Confetti App.dc.html` — the app prototype, for the authenticated layout.
