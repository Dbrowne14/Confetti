@AGENTS.md

# Confetti — development principles

Confetti is developed AI-led: the owner is product owner, Claude implements.
The full roadmap is `docs/ai_workflow_instructions.md`; progress is tracked in
`ROADMAP.md` (keep it up to date at the end of every phase or milestone).

1. Always use pnpm.
2. Maintain strict TypeScript typing.
3. Preserve the existing Confetti visual identity.
4. Preserve existing working functionality.
5. Use the existing Supabase backend unless explicitly agreed otherwise.
6. Never weaken RLS policies to resolve implementation problems.
7. Never expose secrets or privileged credentials.
8. Never make destructive database changes without approval.
9. Maintain version-controlled database migrations (`supabase/migrations/`).
10. Avoid unnecessary dependencies and overengineering.
11. Prefer reusable, maintainable components and business logic.
12. Follow platform-specific best practices.
13. Run relevant checks after each implementation phase:
    `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`.
14. Document important architectural decisions (in `ROADMAP.md` or `docs/`).
15. Use separate Git commits for logical implementation milestones.
16. Do not push to production or publish applications without approval.
17. Do not silently change product requirements.
18. Escalate significant blockers and architectural decisions to the owner.
19. Handle routine technical implementation decisions independently.
20. Keep the existing deployed web application functional throughout development.
21. Pull requests and commit messages must not mention Claude, AI or AI
    authorship anywhere: no `Co-Authored-By: Claude` trailer and no
    "Generated with Claude Code" line.

## Working methodology (per phase)

Inspect → propose a plan → flag decisions needing approval → implement →
run checks → fix → summarise changes → note limitations and risks → give
concise manual test steps → wait for approval before the next major phase.

## Project notes

- SQL migrations are applied by the owner in the Supabase SQL Editor; Claude
  has no database access. Each migration must be additive or safe to stop,
  and say how to verify it.
- Server-only secrets live in `apps/web/lib/supabase/admin.ts` (guarded by
  `server-only`). Never prefix secrets with `NEXT_PUBLIC_`.
- Auth and email configuration: `docs/auth-setup.md`.
- pnpm monorepo (see `README.md`): the web app is `apps/web`; shared,
  platform-neutral logic, types and design tokens are `packages/core`
  (`@confetti/core/<module>`). Core must not import React, Next.js, Expo,
  React Native or browser/Node APIs (enforced by its tsconfig and lint).
  Server Actions, cookies, the proxy and Supabase SSR clients stay in
  `apps/web`. Run the checks from the repo root.
- Mobile app: `apps/mobile` (Expo SDK 58, Expo Router, StyleSheet + theme
  from core tokens). Guide: `docs/mobile.md`. Check native versions with
  `pnpm --filter @confetti/mobile exec expo install --check` and verify it
  bundles with `pnpm --filter @confetti/mobile bundle`.
