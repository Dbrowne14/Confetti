# Confetti — AI-Led Development Roadmap

## 1. Project context

Confetti is a birthday calendar application designed to help users remember birthdays, organise people into social circles, manage gift ideas and receive birthday reminders.

I have personally developed and deployed the initial web application. Going forward, I want to transition to an entirely AI-led development workflow, with you responsible for technical implementation and me acting as product owner.

I will oversee product decisions, approve architectural changes, provide design feedback and test functionality. I do not intend to manually implement the remaining features.

## 2. Current state

The existing web application uses:

- Next.js 16 with App Router
- React
- TypeScript
- Tailwind CSS v4
- Supabase PostgreSQL
- Supabase Auth
- Row Level Security
- Server Actions
- pnpm
- GitHub
- Vercel

The existing application includes:

- Birthday calendar
- Upcoming birthdays
- Social circles
- Individual profiles
- Gift notes
- Adding, editing and deleting birthdays
- Adding, editing and deleting circles
- Responsive desktop and mobile web layouts
- Basic email/password authentication
- Protected application routes
- Supabase session management through Next.js Proxy
- A live Vercel deployment

The current authentication implementation primarily supports a manually created test account. A complete user-facing authentication system still needs to be developed.

Live application:
https://confetti-rho-blue.vercel.app/

## 3. Overall objective

Develop Confetti into a polished, production-ready application available on:

- Web
- iOS
- Android

All platforms should use the same Supabase backend, authentication system and user data.

The mobile application should feel like a genuine native mobile application rather than simply a website embedded inside a mobile container.

The existing visual identity, branding, colours, typography and overall design philosophy should be preserved.

Phase 0 — Understand the existing application

Before implementing anything, inspect the existing Confetti repository to familiarise yourself with its architecture, functionality, database structure and design.

The following technical decisions have already been made:

Next.js for the existing web application

Expo and React Native for the mobile application

TypeScript across both applications

pnpm as the package manager

pnpm monorepo for managing both applications

Existing Supabase backend shared across web and mobile

Expo Router for mobile navigation

Vercel for web deployment

Focus your initial review on:

Understanding the existing features and how they are implemented.

Reviewing the current authentication implementation, database schema and RLS policies in preparation for supporting multiple users.

Identifying types, utilities, business logic and design tokens that can be shared between web and mobile.

Understanding the existing visual identity and design system.

Identifying any significant issues that could obstruct the remaining development.

Planning the transition to a monorepo without disrupting the existing Vercel deployment.

Keep the proposed repository structure simple. Only introduce shared packages where there is a genuine benefit.

Provide a concise summary of your findings, any significant concerns and your recommended approach to the next phase.

Do not modify any files yet. Once this review is complete, we will proceed with completing the authentication system.

## Phase 1 — Complete web authentication

Expand the existing basic login into a complete authentication system using Supabase Auth.

Implement:

- User registration
- Email and password login
- Email verification
- Logout
- Forgotten password
- Password reset
- Persistent sessions
- Appropriate authentication redirects
- Loading and submission states
- Clear and user-friendly error messages
- Account settings
- Password changes
- Account deletion

Preserve the existing Confetti branding throughout all authentication screens.

Review the existing Next.js Proxy and server-side authentication architecture to ensure session refreshing and cookie handling work correctly in production.

Review and test all RLS policies before enabling public registration.

Ensure:

- Each user can only access their own birthdays and circles.
- Users cannot manipulate another user's records.
- A person cannot be assigned to a circle owned by another user.
- Account deletion handles associated data correctly.
- Server-side operations do not rely solely on client-side authentication checks.
- No privileged Supabase credentials are exposed to the browser.

Test authentication using at least two separate user accounts.

Configure and document any required Supabase email templates, redirect URLs, email delivery settings and production authentication settings.

Do not introduce social login unless we agree it is necessary.

## Phase 2 — Complete and stabilise the web application

Review the existing web application and resolve outstanding functionality or usability issues.

Focus on:

- Calendar accuracy
- Birthday date calculations
- Birthdays with unknown birth years
- Leap-year birthdays
- Time-zone handling
- Upcoming birthday grouping
- Circle management
- Profile management
- Gift notes
- Form validation
- Loading states
- Error handling
- Empty states
- Confirmation dialogs for destructive actions
- Consistent navigation
- Accessibility
- Mobile browser usability

Ensure deleting a circle handles associated people appropriately without accidentally deleting their birthday records.

Review database constraints and validation so that invalid or unauthorised data cannot be submitted.

Preserve the existing design. Do not undertake an unnecessary visual redesign.

Create a stable web application baseline before beginning mobile development.

## Phase 3 — Shared architecture and repository preparation

Implement the architecture agreed during Phase 0.

Where appropriate, extract reusable functionality into shared packages, including:

- TypeScript types
- Database types
- Birthday and date utilities
- Validation schemas
- Business logic
- Colour and contrast utilities
- Design tokens
- Platform-independent constants

Keep platform-specific code separate.

In particular:

- Next.js Server Actions should remain web-specific.
- Next.js cookie handling and Proxy logic should remain web-specific.
- React Native should use an appropriate mobile Supabase client.
- Browser-specific APIs should not be imported into shared mobile code.
- Native UI components should not depend on HTML or browser CSS.

Maintain one Supabase backend.

If migrating to a monorepo, ensure the existing Vercel deployment continues to work and update its build configuration where necessary.

Document the final repository structure.

## Phase 4 — Native mobile application foundation

Create a native mobile application targeting iOS and Android.

Investigate and use the following technologies where appropriate:

- Expo
- React Native
- TypeScript
- Expo Router
- NativeWind or an appropriate React Native styling solution
- Supabase JS
- Expo Notifications
- EAS Build

Verify dependency compatibility before selecting versions.

Establish:

- Mobile project structure
- Navigation architecture
- Shared design tokens
- Typography
- Colour palette
- Icons
- Safe-area handling
- Status bar configuration
- Keyboard handling
- Native modal and drawer patterns
- Reusable mobile UI components
- App icon and splash screen foundations

The mobile app should be visually consistent with the web application while using appropriate native interaction patterns.

Avoid blindly translating web components into React Native.

Provide instructions for running and testing the application on a physical phone.

## Phase 5 — Mobile authentication

Implement the mobile equivalent of the web authentication system.

Include:

- Registration
- Login
- Logout
- Email verification
- Forgotten password
- Password reset
- Persistent sessions
- Protected navigation
- Account settings
- Account deletion

Use the existing Supabase Auth backend.

Implement secure and appropriate mobile session storage and token refreshing.

Configure deep linking where required for email verification and password recovery.

A user who registers on the web should be able to log into the mobile application using the same credentials and immediately access their existing data.

Likewise, users who register on mobile should be able to access their account on the web.

## Phase 6 — Mobile feature parity

Recreate all existing Confetti functionality in the native application.

### Calendar

- Monthly calendar
- Month navigation
- Birthday indicators
- Colour-coded circles
- Birthday selection
- Individual birthday profiles

### Upcoming birthdays

- Upcoming birthday list
- This week
- This month
- Next month
- Appropriate chronological ordering
- Birthday countdowns where appropriate

### People and profiles

- Add birthdays
- Edit birthdays
- Delete birthdays
- Optional birth year
- Assign and change circles
- Gift notes
- Individual profiles

### Circles

- View circles
- Create circles
- Edit circles
- Delete circles
- Custom circle colours
- Circle membership
- Uncategorized people

### General mobile experience

- Native navigation
- Appropriate touch targets
- Smooth transitions
- Native-feeling forms
- Loading states
- Error states
- Empty states
- Pull-to-refresh where appropriate
- Keyboard and safe-area handling

Ensure changes made on mobile are reflected in the web application and vice versa when data is refreshed.

Prioritise reliability and usability over unnecessary animations or additional features.

## Phase 7 — Birthday reminders and notifications

Design and implement the birthday reminder system.

First propose the notification architecture and explain the trade-offs between local notifications and server-scheduled push notifications.

The system should support:

- Enabling and disabling reminders
- Notification permissions
- Configurable reminder timing
- Birthday-day reminders
- Advance birthday reminders
- Appropriate notification content
- Recurring annual birthdays
- User time zones
- Changes to birthday dates
- Deleted birthdays
- Changes to notification preferences
- Multiple devices where appropriate

Investigate:

- Expo Notifications
- Push notification tokens
- Supabase Edge Functions
- Scheduled jobs
- Supabase Cron
- Notification delivery infrastructure

Do not introduce unnecessary paid services.

Ensure notifications are not duplicated and that users do not receive reminders for deleted birthdays or disabled reminders.

Store notification preferences appropriately so that they remain consistent across devices.

Obtain my approval before implementing the final notification architecture.

## Phase 7.6 — Adding people to circles

Follow-up to Phase 7.5 (owner request, 14 Dec 2026). Spec and source of truth
for values: `docs/phase 7.5/confetti_add_to_circles.md`; visual reference:
`docs/phase 7.5/Confetti Add People to Circles.pdf`. Phase 7.5 must be
finished first (including the circle palette migration).

Let people fill a circle from the circle itself, not only by editing each
person:

- "Add people" on the circle screen: an empty-circle state, and a coral
  button beside the PEOPLE label
- A choice sheet with exactly two options: "Add from your birthdays" and
  "New birthday" (never the word "contacts")
- A searchable tickable list: Uncategorised first, then other circles, then
  "Already in {circle}" (ticked, disabled); "Moves from {circle}" warnings and
  a footer summary; one batch write on confirm
- A toast confirming who was added (no Undo for now)
- New birthday opened with the circle preselected, returning to the circle
- New circle in two steps: name and colour, then the tickable list (with
  "Skip for now"), noting when a colour is already used

The data model does not change: each person is in one circle or none, so
adding someone from another circle moves them, and the UI says so first.

Not in this phase: people in several circles, importing phone contacts, more
than five circle colours. Undo on the toast and swipe to remove (spec items
4 and 6) are deferred as possible future features, depending on user
testing.

Build on both web and mobile, with the existing fonts and colour tokens.

## Phase 7.7 — Own domain and email sending

Owner decisions (14 Dec 2026): buy `nevermissaday.app` now, ahead of the
mobile launch; move the web app to it; send from the Resend-verified
subdomain `mail.nevermissaday.app`; stay on Resend's free plan until usage
justifies an upgrade. Guide me through the manual steps one at a time.

Verify a sending domain with Resend and switch Supabase Auth's SMTP sender
and the reminder emails to it, so that:

- Email verification and password recovery work for any new user
- Authentication can be tested properly with several real accounts
- Emails come from a branded Confetti address

This is mostly configuration in Resend, Supabase, Vercel and DNS. Give me
exact, ordered steps; update the docs; check nothing in the code assumes the
test sender or the `vercel.app` address. If the web app moves to the new
domain, include the Supabase Site URL and Redirect URL changes, and keep the
old address working until the switch is complete.

## Phase 7.8 — Native iOS builds, push and TestFlight

Owner decisions (14 Dec 2026): join the Apple Developer Program (individual
enrolment assumed, to be confirmed); bundle identifier
`app.nevermissaday.confetti` (subject to availability and confirmation).
Defer Google Play and Android publication until the iOS app is stable, but
keep the app cross-platform throughout.

Depends on Phase 7.7 (universal links need the web app's final domain).

Set up and test:

- EAS builds (development, preview, production profiles) and the iOS bundle
  identifier, agreed with me first
- A development build on my iPhone, replacing Expo Go for day-to-day testing
- Native push reminders end to end (built in Phase 7)
- Universal links for verification and password-reset emails, with the
  emailed codes kept as a fallback
- Internal TestFlight distribution

Give me clear steps for anything I must do (enrolment, App Store Connect,
Expo account, device registration). External TestFlight testing and App
Store submission are not part of this phase.

## Phase 8 — Production readiness

Prepare both applications for use by real users.

Review and implement:

- Production security
- RLS policy testing
- Database integrity
- Authentication security
- Input validation
- Error handling
- Performance optimisation
- Accessibility
- Privacy considerations
- Account deletion
- Data retention
- Logging and monitoring
- Environment variable management
- Database migrations
- Backup and recovery considerations
- Dependency auditing

Review the implications of storing personal information about users' friends and family, including birthdays and gift notes.

Identify any privacy policy, terms of service and app store disclosure requirements. The privacy policy and support pages can be hosted on the domain from Phase 7.7; they are needed before external TestFlight testing.

Draft any required policies for my review rather than making unsupported legal compliance claims.

Keep the application simple and avoid enterprise-level infrastructure that is unnecessary for an early-stage personal project.

## Phase 9 — Testing and beta distribution

Create a structured testing plan covering:

- Web application
- iOS application
- Android application
- Authentication
- Multiple user accounts
- Data isolation
- Cross-platform data consistency
- Calendar calculations
- CRUD functionality
- Notifications
- Error scenarios
- Slow or unavailable network connections
- Session expiry and refreshing
- Real-device behaviour

Introduce automated tests for critical business logic and security-sensitive functionality where appropriate.

Run TypeScript checks, linting, tests and production builds.

Prepare the mobile application for:

- Expo development builds (set up in Phase 7.8)
- Internal testing
- iOS TestFlight: internal testing is set up in Phase 7.8; add external
  testers (Apple beta review, privacy policy URL)
- Android internal testing (needs a Google Play developer account, not yet
  decided)

Multi-user authentication testing starts in Phase 7.7, once any address can
receive auth emails.

Provide clear instructions for anything that requires my manual involvement, including developer accounts, device permissions, certificates and external dashboard configuration.

Do not publish the application without my explicit approval.

## Phase 10 — Public release

Once beta testing is complete and I approve the application, prepare for public release.

Include:

- Final app icon
- Splash screen
- App Store screenshots
- Google Play screenshots
- App descriptions
- Privacy policy
- Support information
- Store metadata
- App versioning
- Production builds
- Submission requirements

Identify any remaining costs, external accounts or approvals required.

Prepare the submission materials, but do not submit or publish without my approval.

## Permanent development instructions

Create and maintain a CLAUDE.md file containing the following principles:

1. Always use pnpm.
2. Maintain strict TypeScript typing.
3. Preserve the existing Confetti visual identity.
4. Preserve existing working functionality.
5. Use the existing Supabase backend unless explicitly agreed otherwise.
6. Never weaken RLS policies to resolve implementation problems.
7. Never expose secrets or privileged credentials.
8. Never make destructive database changes without approval.
9. Maintain version-controlled database migrations.
10. Avoid unnecessary dependencies and overengineering.
11. Prefer reusable, maintainable components and business logic.
12. Follow platform-specific best practices.
13. Run relevant checks after each implementation phase.
14. Document important architectural decisions.
15. Use separate Git commits for logical implementation milestones.
16. Do not push to production or publish applications without approval.
17. Do not silently change product requirements.
18. Escalate significant blockers and architectural decisions to me.
19. Handle routine technical implementation decisions independently.
20. Keep the existing deployed web application functional throughout development.

## Working methodology

For each phase:

1. Inspect the relevant existing code.
2. Propose an implementation plan.
3. Identify significant decisions requiring my approval.
4. Implement the approved phase.
5. Run relevant tests, type checks and builds.
6. Resolve implementation errors.
7. Summarise what has changed.
8. Explain any outstanding limitations or risks.
9. Provide concise manual testing instructions.
10. Wait for my approval before progressing to the next major phase.

I do not need detailed explanations of every line of code. I want concise explanations of important architectural decisions, product implications, security considerations and anything requiring my involvement.

Maintain a ROADMAP.md file that tracks completed phases, current progress, outstanding tasks, technical decisions and known issues.

## Immediate instruction

Begin with Phase 0 only.

Audit the existing Confetti repository and provide your recommended architecture and implementation plan.

Do not modify the codebase, install dependencies, restructure the repository or make database changes until I have reviewed and approved your recommendations.