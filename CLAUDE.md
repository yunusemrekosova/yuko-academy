# Project: AI with YUKO Academy

See PLAN.md for the full build plan. Execute one task at a time.

## Code standards (enforce on every edit)

- TypeScript strict. No `any` without a justifying comment.
- Function components, typed `{Name}Props` interfaces.
- No default exports except Next.js pages/layouts.
- Server-only code imports `'server-only'`. Never import `@anthropic-ai/sdk` in a client component.
- Tailwind: layout → spacing → sizing → colour → typography → state.
- Commits: Conventional Commits (feat/fix/chore/docs/refactor).

## Workflow

- Run `npm run build` after each task before moving on.
- Commit at the end of each phase with message `chore: phase N complete`.
- If a task exceeds 5 minutes or hits a blocker, stop and report.
- Do not install deps not listed in PLAN.md without asking.
- Do not change mission content, rubrics, or XP values.

## Never do

- No `any` types, no unused imports, no commented-out code.
- No new dependencies without approval.
- No deploying until Phase 6.
