# Confetti

A birthday calendar: remember birthdays, organise people into circles, keep
gift notes and (soon) get reminders. Web today; iOS and Android next, all on
one Supabase backend.

Live web app: https://nevermissaday.app/ (also still at https://confetti-rho-blue.vercel.app/)

## Repository structure

A pnpm monorepo. Each app owns its platform code; only platform-neutral code
is shared.

```
confetti/
├── apps/
│   └── web/                 Next.js 16 web app (deployed on Vercel)
│       ├── app/             routes (App Router)
│       ├── components/      React + Tailwind UI
│       ├── lib/
│       │   ├── actions/     Server Actions, FormData parsing (web only)
│       │   ├── auth/        auth flow helpers, cookies (web only)
│       │   ├── fetches/     server-side reads
│       │   ├── supabase/    SSR/browser/admin Supabase clients (web only)
│       │   └── data/        web navigation routes
│       ├── proxy.ts         session refresh + recovery redirect (Next.js Proxy)
│       └── tests/           web tests (FormData parsing, tokens sync, auth)
│   └── mobile/              Expo (React Native) app for iOS and Android
│       ├── src/app/         routes (Expo Router)
│       ├── src/components/  native UI components
│       └── src/theme/       fonts, type scale, spacing (tokens from core)
├── packages/
│   └── core/                @confetti/core: shared, platform-neutral TypeScript
│       ├── src/             imported as @confetti/core/<file>
│       └── tests/
├── supabase/                the one backend: migrations, checks, RLS tests
├── docs/                    product, setup and testing docs
└── ROADMAP.md               progress and technical decisions
```

### What is in `@confetti/core`

| Module | Contents |
|---|---|
| `types` | `Person`, `Circle` app records |
| `database` | `Database` type for `createClient<Database>()`, column lists, row ↔ record mappers |
| `dates` | calendar-day helpers, leap years, "today" in a time zone |
| `birthdays` | next birthday, upcoming order, age, birth-date validation |
| `calendar` | month grid (Monday first), birthdays on a day |
| `upcoming` | This Week / Later this Month / month grouping |
| `circles`, `people`, `account` | filtering, initials, counts, cooldowns |
| `timeZones` | IANA time zone validation and labels |
| `validation/auth` | email, name and password rules and messages |
| `validation/records` | birthday and circle validation (limits match the database checks) |
| `colour` | readable text colour on a circle colour |
| `tokens` | design tokens: colours, circle colours, shadows, fonts |
| `navigation` | the four main destinations |

Rules for `packages/core`:

- No React, Next.js, Expo, React Native or `@supabase/ssr` imports, and no
  browser or Node globals. Its `tsconfig.json` has no DOM/Node types and its
  lint config blocks those imports, so a mistake fails `pnpm typecheck` or
  `pnpm lint`.
- It ships TypeScript source (no build step); Next.js (Turbopack) and Metro
  compile it.
- `tokens.ts` is the source of brand values. The web Tailwind theme in
  `apps/web/app/globals.css` repeats them; `apps/web/tests/tokens.test.ts`
  fails if the two differ.

Stays platform-specific: Server Actions, cookie handling, the Proxy, Supabase
SSR clients and all UI. Mobile has its own native components (no HTML or
browser CSS) and will have its own Supabase client.

## Development

Requires Node 20+ and pnpm (version pinned in `package.json`). Run everything
from the repository root.

```bash
pnpm install
pnpm dev          # web app on http://localhost:3000
pnpm mobile       # mobile app in Expo Go (see docs/mobile.md)
pnpm typecheck    # all packages
pnpm lint
pnpm test
pnpm build        # production build of the web app
```

Environment variables for the web app go in `apps/web/.env.local` (see
`docs/auth-setup.md`).

## Deployment (Vercel)

Vercel project settings for the monorepo:

- **Root Directory:** `apps/web`
- **Include files outside the Root Directory in the Build Step:** enabled
  (the app imports `packages/core`)
- Framework preset, install and build commands: defaults (Vercel detects the
  pnpm workspace and installs from the repository root)
- Environment variables: unchanged

## Docs

- `ROADMAP.md`: phases, progress, technical decisions, known issues
- `docs/mobile.md`: running the mobile app on a phone, its structure and design decisions
- `docs/auth-setup.md`: Supabase Auth, email and environment setup
- `docs/architecture.md`: product architecture
- `docs/ai_workflow_instructions.md`: the full development roadmap
