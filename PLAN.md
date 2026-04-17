# AI with YUKO Academy — Build Plan

This document is the single source of truth for building the **AI with YUKO Academy** MVP during a 1-hour hackathon window. It is written to be executed task by task by Claude Code. Each task is scoped to a few minutes of work and has a clear "done" criterion.

Read the full document once before starting. Then execute Phase 0 → Phase 6 in order. Do not skip tasks. Do not expand scope without explicit instruction.

---

## 1. Product Summary

**AI with YUKO Academy** is a web app where members of the AI with YUKO community complete short missions that teach them how to use Claude.ai's newest features. Each mission sends the user into Claude.ai to actually use a feature, then asks them to paste proof back into the Academy. Claude (via API) grades the proof against a rubric and returns pass/fail plus feedback. Passing earns XP and unlocks the next mission.

The Academy is **self-serve** and **gamified**. No login, no database. Progress is stored in `localStorage`. The owner's Anthropic API key funds all validations until credits run out.

### Non-goals for MVP

- No authentication or user accounts
- No persistent database
- No leaderboard (Phase 2)
- No live workshop sync / Companion mode (Phase 2)
- No user-submitted missions (Phase 2)

### Primary success criteria

1. A new visitor can complete all 5 missions end-to-end without instructions from Yunus.
2. Each validation call costs under $0.01 and returns in under 10 seconds.
3. The app is visually polished enough to demo to a hackathon judge.
4. The repo is clean, typed, and deployable to Vercel with one command.

---

## 2. Tech Stack

| Layer            | Choice                                         | Reason                                       |
| ---------------- | ---------------------------------------------- | -------------------------------------------- |
| Framework        | Next.js 14+ (App Router)                       | SSR, API routes, Vercel-native               |
| Language         | TypeScript (strict)                            | Type safety, AI-assisted editing             |
| Styling          | Tailwind CSS                                   | Fast iteration, matches shadcn               |
| UI primitives    | shadcn/ui                                      | Accessible, unstyled-by-default              |
| LLM              | `@anthropic-ai/sdk`, model `claude-sonnet-4-5` | Best grading quality per cost                |
| Storage (client) | `localStorage`                                 | Zero backend, fine for MVP                   |
| Storage (server) | None for MVP                                   | Rate limit added in Phase 1.5 if time allows |
| Deploy           | Vercel                                         | One-click, env vars, preview URLs            |
| Lint/Format      | ESLint + Prettier                              | Enforce code standards                       |
| Icons            | `lucide-react`                                 | Ships with shadcn                            |
| Confetti         | `canvas-confetti`                              | Feedback on mission pass                     |

### Environment variables

```
ANTHROPIC_API_KEY=sk-ant-...
```

That is the only variable required for the MVP.

---

## 3. Architecture

```
app/
  layout.tsx                   Root layout, fonts, theme
  page.tsx                     Home: onboarding + mission grid
  mission/[id]/page.tsx        Mission detail + proof submission
  api/
    validate/route.ts          POST proof -> Claude grades -> JSON verdict
components/
  ui/                          shadcn components (button, card, etc.)
  MissionCard.tsx              Card on home grid
  ProofForm.tsx                Textarea + submit on mission page
  ResultCard.tsx               Pass/fail feedback display
  XPBadge.tsx                  XP counter
  OnboardingDialog.tsx         Name capture on first visit
lib/
  missions.ts                  Mission definitions + rubrics (source of truth)
  anthropic.ts                 SDK client
  storage.ts                   localStorage read/write helpers
  prompts.ts                   Validation system prompt builder
types/
  index.ts                     Shared types
```

Client reads missions from `lib/missions.ts` (statically imported), tracks progress in `localStorage`, and POSTs proofs to `/api/validate`. The API route builds a system prompt from the mission's rubric, calls Claude, parses the JSON response, and returns the verdict.

---

## 4. Missions (MVP content)

All 5 missions ship on launch. Each has: `id`, `order`, `title`, `feature`, `description`, `instructions`, `rubric`, `xp`, `emoji`.

### Mission 1: Auto-Memory

- **Feature:** Claude's cross-chat memory
- **Challenge:** In a fresh Claude.ai chat, tell Claude one personal detail (hobby, pet name, favourite food). Start a new chat. Ask Claude to tell you something it remembers about you.
- **Proof required:** Paste both conversations.
- **Rubric (all must be true):**
  1. Two distinct Claude.ai conversations are pasted.
  2. A personal detail was shared in the first conversation.
  3. In the second conversation, Claude recalled that detail.
- **XP:** 100

### Mission 2: claude.ai/design

- **Feature:** Visual generation on claude.ai/design
- **Challenge:** Go to claude.ai/design. Generate one visual (poster, diagram, illustration, anything).
- **Proof required:** Paste the share link OR a 2-sentence description of what you generated and how you prompted it.
- **Rubric:**
  1. User clearly used claude.ai/design (not regular chat artifacts).
  2. A specific visual output is described or linked.
- **XP:** 100

### Mission 3: /btw command

- **Feature:** The `/btw` shortcut for tangential questions
- **Challenge:** Start a focused conversation with Claude about any topic. Mid-way, use `/btw` to ask a completely unrelated quick question. Return to the main topic.
- **Proof required:** Paste the relevant excerpt of the conversation.
- **Rubric:**
  1. `/btw` appears in the pasted transcript.
  2. The `/btw` question is clearly off-topic from the main thread.
  3. The main conversation resumes afterwards.
- **XP:** 100

### Mission 4: Routines

- **Feature:** Claude Routines (scheduled / automated tasks)
- **Challenge:** Create one Routine in Claude.ai that does something genuinely useful for you (morning briefing, weekly summary, reminder, etc.).
- **Proof required:** Describe the Routine in 2 to 4 sentences: what it does, when it runs, what output it produces.
- **Rubric:**
  1. A specific schedule or trigger is mentioned.
  2. A clear automated output is described.
  3. The routine solves a real user need, not a throwaway example.
- **XP:** 150

### Mission 5: Artifacts

- **Feature:** Interactive artifacts
- **Challenge:** Ask Claude to build you a small interactive tool as an artifact (calculator, quiz, timer, anything you will actually use).
- **Proof required:** Describe what you built and paste one prompt you used.
- **Rubric:**
  1. The output was an interactive artifact (not just text).
  2. The user describes interacting with it, not just generating it.
  3. The prompt is included.
- **XP:** 150

**Total possible XP:** 600. On hitting 600, show a "Graduated" screen with a share button.

---

## 5. Validation Prompt Shape

The `/api/validate` route takes `{ missionId, proof }` and builds a prompt like:

```
System:
You are a strict but kind grader for the "AI with YUKO Academy".
You are grading a student's proof that they completed a mission.

MISSION: {mission.title}
FEATURE TAUGHT: {mission.feature}

RUBRIC (ALL items must be true to pass):
{mission.rubric as numbered list}

STUDENT PROOF:
<<<
{proof}
>>>

Return ONLY valid JSON in this exact shape, no prose, no markdown:
{
  "passed": boolean,
  "feedback": string,   // 2 sentences max. Warm, specific, mention one concrete detail from the proof.
  "xp": number          // {mission.xp} if passed, 0 if failed
}
```

Parse defensively. If `JSON.parse` fails, return a 500 with a generic message and log the raw content.

Use `claude-sonnet-4-5`, `max_tokens: 400`, `temperature: 0`.

---

## 6. Code Standards (enforced across all tasks)

- TypeScript `strict: true`. No `any` except where typing third-party responses, and only with a `// eslint-disable-next-line` and a comment.
- No default exports except for Next.js pages and layouts.
- All components are function components with typed props interfaces named `{Component}Props`.
- Server-only code (anything touching the Anthropic SDK) lives in `app/api/` or files imported only by API routes. Never import `@anthropic-ai/sdk` into a client component.
- No business logic in pages. Pages compose components and call `lib/` helpers.
- All user-facing copy lives in the component that renders it or in `lib/missions.ts`. No i18n layer for MVP.
- Tailwind classes ordered: layout → spacing → sizing → colour → typography → state. Use `clsx` or `cn()` for conditional classes.
- Every `fetch` has error handling. Every JSON parse is wrapped in `try/catch`.
- ESLint and Prettier pass with zero warnings before every commit.
- Commits follow Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`.

---

## 7. Task Breakdown

Each task is designed to take 2 to 5 minutes of focused Claude Code work. Execute in order. After each task, verify the "Done when" criterion before moving to the next.

### PHASE 0 — Repository Setup

#### Task 0.1 — Initialise Next.js project

- **Do:** Run `npx create-next-app@latest yuko-academy --typescript --tailwind --app --eslint --src-dir=false --import-alias="@/*" --use-npm`. Accept Turbopack if prompted.
- **Done when:** `yuko-academy/` directory exists with a working `npm run dev` on port 3000.

#### Task 0.2 — Configure TypeScript strict mode

- **Do:** In `tsconfig.json`, ensure `"strict": true`, `"noUncheckedIndexedAccess": true`, `"noImplicitOverride": true`. Run `npm run build` to confirm no errors.
- **Done when:** Build passes with strict settings.

#### Task 0.3 — Install runtime dependencies

- **Do:** `npm install @anthropic-ai/sdk canvas-confetti lucide-react clsx tailwind-merge class-variance-authority`.
- **Done when:** Dependencies appear in `package.json` and `node_modules/` resolves them.

#### Task 0.4 — Install dev dependencies and configure Prettier

- **Do:** `npm install -D prettier prettier-plugin-tailwindcss @types/canvas-confetti`. Create `.prettierrc.json` with: `{ "semi": true, "singleQuote": true, "trailingComma": "all", "printWidth": 100, "plugins": ["prettier-plugin-tailwindcss"] }`. Create `.prettierignore` mirroring `.gitignore` essentials.
- **Done when:** `npx prettier --check .` runs without crashing.

#### Task 0.5 — Set up shadcn/ui

- **Do:** Run `npx shadcn@latest init`. Choose: New York style, Neutral base colour, CSS variables yes. Then add components: `npx shadcn@latest add button card badge textarea dialog progress`.
- **Done when:** `components/ui/` contains button, card, badge, textarea, dialog, progress.

#### Task 0.6 — Environment files

- **Do:** Create `.env.local` with `ANTHROPIC_API_KEY=` (empty, user fills). Create `.env.example` with the same key. Ensure `.env.local` is in `.gitignore` (Next.js adds it by default, verify).
- **Done when:** `.env.example` is committable, `.env.local` is git-ignored.

#### Task 0.7 — Folder scaffolding

- **Do:** Create empty directories/files: `lib/missions.ts`, `lib/anthropic.ts`, `lib/storage.ts`, `lib/prompts.ts`, `lib/utils.ts` (may already exist from shadcn), `types/index.ts`, `components/MissionCard.tsx`, `components/ProofForm.tsx`, `components/ResultCard.tsx`, `components/XPBadge.tsx`, `components/OnboardingDialog.tsx`, `app/mission/[id]/page.tsx`, `app/api/validate/route.ts`. Use empty exports (`export {};`) as placeholders to avoid TS errors.
- **Done when:** `npm run build` still passes with the scaffolded structure.

#### Task 0.8 — README

- **Do:** Replace the default Next.js README with a short project README covering: what the project is, how to run locally (`npm install`, copy `.env.example` to `.env.local`, add key, `npm run dev`), tech stack, and a link back to `PLAN.md`.
- **Done when:** README renders cleanly on GitHub preview.

#### Task 0.9 — Initialise git and push to GitHub

- **Do:** `git init`, `git add .`, `git commit -m "chore: initial scaffold"`. Create a new public GitHub repo named `yuko-academy` under the user's account (use `gh repo create yuko-academy --public --source=. --remote=origin --push` if `gh` CLI is available, otherwise instruct user to create via web UI and paste the remote URL, then `git push -u origin main`).
- **Done when:** Repo visible on GitHub with initial commit.

---

### PHASE 1 — Core Data Layer

#### Task 1.1 — Define shared types

- **Do:** In `types/index.ts`, export:
  - `Mission` interface: `id: string; order: number; title: string; feature: string; emoji: string; description: string; instructions: string[]; rubric: string[]; xp: number;`
  - `ValidationResult` interface: `passed: boolean; feedback: string; xp: number;`
  - `UserProgress` interface: `name: string; completedMissions: string[]; totalXp: number;`
- **Done when:** File compiles, types are importable via `@/types`.

#### Task 1.2 — Write mission content

- **Do:** In `lib/missions.ts`, export a typed `const MISSIONS: Mission[]` containing all 5 missions exactly as specified in Section 4 of this plan. Include a helper `export function getMission(id: string): Mission | undefined`.
- **Done when:** Array has 5 entries, all required fields populated, types match.

#### Task 1.3 — Anthropic client

- **Do:** In `lib/anthropic.ts`, export a single configured `Anthropic` instance reading from `process.env.ANTHROPIC_API_KEY`. Throw a clear error at import time if the key is missing. Mark the file with `import 'server-only';` at the top.
- **Done when:** Importing into a client component causes a build error (verifying server-only works).

#### Task 1.4 — Prompt builder

- **Do:** In `lib/prompts.ts`, export `buildValidationPrompt(mission: Mission, proof: string): { system: string; user: string }` matching Section 5 exactly. The system prompt contains the rubric; the user message contains the proof wrapped in `<<<` `>>>`.
- **Done when:** Given a mission and a proof string, it returns two well-formed strings.

#### Task 1.5 — Client storage helpers

- **Do:** In `lib/storage.ts`, export:
  - `getProgress(): UserProgress` (returns default empty progress if none)
  - `setProgress(p: UserProgress): void`
  - `markCompleted(missionId: string, xp: number): UserProgress`
  - `resetProgress(): void`
    All wrapped in `typeof window !== 'undefined'` guards so they are safe to import anywhere. Key: `'yuko-academy-progress'`.
- **Done when:** Functions round-trip a `UserProgress` object via localStorage in dev.

---

### PHASE 2 — API Route

#### Task 2.1 — Validation route

- **Do:** In `app/api/validate/route.ts`, implement a `POST` handler that:
  1. Parses body as `{ missionId: string; proof: string }`.
  2. Looks up the mission. If not found, return 400.
  3. If `proof.trim().length < 20`, return `{ passed: false, feedback: "Your proof is too short to grade. Paste the full excerpt.", xp: 0 }`.
  4. Builds the prompt via `buildValidationPrompt`.
  5. Calls `anthropic.messages.create` with `model: 'claude-sonnet-4-5'`, `max_tokens: 400`, `temperature: 0`, the system prompt, and a single user message.
  6. Extracts text from `response.content[0]` (type narrow to `text`).
  7. Parses JSON with a try/catch. On parse failure, logs raw text and returns 500.
  8. Validates the shape (`passed` boolean, `feedback` string, `xp` number) and returns it.
- **Done when:** `curl -X POST localhost:3000/api/validate -H "Content-Type: application/json" -d '{"missionId":"auto-memory","proof":"test proof that is long enough to pass the length check but will fail the rubric"}'` returns a valid JSON verdict.

#### Task 2.2 — Request validation and error shape

- **Do:** Define a Zod-free manual guard (to avoid adding a dep): a `isValidPayload` helper at the top of the route file. Standardise error responses to `{ error: string }` with appropriate status codes (400 for bad input, 500 for server errors).
- **Done when:** Malformed payloads get 400 with clear error messages.

---

### PHASE 3 — UI Components

#### Task 3.1 — XPBadge component

- **Do:** Build `components/XPBadge.tsx`. Props: `{ xp: number }`. Renders a small pill with a star icon and the XP total. Uses shadcn `Badge` as base.
- **Done when:** Renders inline, readable, matches the neutral theme.

#### Task 3.2 — MissionCard component

- **Do:** Build `components/MissionCard.tsx`. Props: `{ mission: Mission; status: 'locked' | 'available' | 'completed' }`. Renders a shadcn `Card` showing emoji, title, feature name, XP, and a status indicator. Locked cards are greyed out and not clickable. Available and completed cards link to `/mission/{id}`. Completed cards show a check icon.
- **Done when:** Three cards in different states render correctly on a test page.

#### Task 3.3 — OnboardingDialog component

- **Do:** Build `components/OnboardingDialog.tsx`. Uses shadcn `Dialog`. Shows on first visit (when `getProgress().name` is empty). One input (name), one submit button. On submit, calls `setProgress` with the entered name and closes.
- **Done when:** Dialog opens on first visit, stores name, does not reopen.

#### Task 3.4 — ProofForm component

- **Do:** Build `components/ProofForm.tsx`. Props: `{ missionId: string; onResult: (r: ValidationResult) => void }`. A shadcn `Textarea` (min 10 rows), a submit button, and loading state while the request is in flight. On submit: POST to `/api/validate`, call `onResult`.
- **Done when:** Submitting sends a request and surfaces the result.

#### Task 3.5 — ResultCard component

- **Do:** Build `components/ResultCard.tsx`. Props: `{ result: ValidationResult; onContinue: () => void }`. Renders a shadcn `Card` with pass/fail styling (green vs amber), the feedback text, XP earned, and a "Continue" button. On pass, fires `canvas-confetti` in a `useEffect`.
- **Done when:** Pass state shows confetti; fail state prompts retry.

---

### PHASE 4 — Pages

#### Task 4.1 — Home page

- **Do:** Build `app/page.tsx` as a client component (`'use client'`). On mount: read progress from `localStorage`. If no name, show `OnboardingDialog`. Otherwise show a header with greeting + `XPBadge`, followed by a responsive grid of `MissionCard`s. Determine status per mission: `completed` if in `completedMissions`, `available` if previous mission is completed (first mission always available), `locked` otherwise. At the bottom, if all missions are complete, show a "Graduated" section with a share button that copies a pre-written message to clipboard.
- **Done when:** Navigating to `/` shows the grid, unlocks progress, and handles the end state.

#### Task 4.2 — Mission detail page

- **Do:** Build `app/mission/[id]/page.tsx` as a client component. Read the `id` from `useParams`. Fetch the mission via `getMission`. If not found, show a "mission not found" message with a link home. Otherwise render: back link, emoji + title, description, instructions as a numbered list, `ProofForm`, and conditionally `ResultCard`. On a passing result, call `markCompleted` and update UI. The "Continue" button on `ResultCard` navigates back to `/`.
- **Done when:** Full flow works: load mission → paste proof → submit → see result → return home with progress updated.

#### Task 4.3 — Root layout polish

- **Do:** In `app/layout.tsx`, set metadata (title: "AI with YUKO Academy", description: a single sentence). Import Inter from `next/font/google`. Set the `<body>` background to a subtle navy gradient. Add a footer with "Built by Yunus Emre · AI with YUKO".
- **Done when:** Every page has consistent typography and chrome.

---

### PHASE 5 — Visual Polish

#### Task 5.1 — Brand palette

- **Do:** In `app/globals.css`, override the shadcn CSS variables to match the Workshops & Trainings palette: deep navy (`--primary`) and warm gold (`--accent` or a custom `--yuko-gold`). Update `MissionCard` and `ResultCard` to use these where appropriate.
- **Done when:** The app visibly reads "AI with YUKO" at a glance rather than generic shadcn grey.

#### Task 5.2 — Empty / edge states

- **Do:** Add friendly copy for: mission not found, validation failed (network or 500), submission too short, all missions completed. No raw error stacks in the UI.
- **Done when:** Every failure path shows human copy.

#### Task 5.3 — Mobile check

- **Do:** Test on a 375px viewport. Fix any overflow, stacking, or tap target issues in the grid, mission page, and dialog.
- **Done when:** No horizontal scroll on mobile; all interactive elements are at least 44px tall.

---

### PHASE 6 — Deploy

#### Task 6.1 — Final lint and build

- **Do:** Run `npm run lint` and `npm run build`. Fix all warnings and errors.
- **Done when:** Both commands exit cleanly.

#### Task 6.2 — Commit and push

- **Do:** Stage everything, commit with `feat: ship academy mvp`, push to `main`.
- **Done when:** Latest commit on GitHub main reflects the full MVP.

#### Task 6.3 — Deploy to Vercel

- **Do:** Run `npx vercel --prod` (user may need to log in first). When prompted, link to the GitHub repo. Add `ANTHROPIC_API_KEY` in the Vercel dashboard under Project Settings → Environment Variables (Production scope).
- **Done when:** Production URL responds 200 and serves the home page.

#### Task 6.4 — Smoke test production

- **Do:** On the production URL, complete Mission 1 end-to-end with a real proof. Confirm validation returns within 10 seconds and progress persists on reload.
- **Done when:** Full loop works on the live URL.

---

## 8. Phase 2 — Companion Mode (Deferred)

Do **not** build any of this during the hackathon. Captured here so the MVP doesn't paint us into a corner.

Companion mode turns the Academy into a **live workshop tool**. While Yunus teaches, participants open the app and see a banner highlighting the mission he's currently demoing. A host dashboard shows live completion counts per mission, visible on the Zoom screen-share.

### Phase 2 additions

- **Upstash Redis** (free tier) for a tiny shared state store: current active mission + per-mission completion counter.
- **`/host` page** with buttons to set the active mission and a live counter grid (polled every 3 seconds).
- **`/api/active` route** (GET current active mission, POST to set it, protected by a simple `HOST_SECRET` env var).
- **`/api/stats` route** to read completion counters.
- **Banner component** on the home page that polls `/api/active` and surfaces "Yunus is demoing Mission X".
- **Rate limiting** via Upstash (10 validations per IP per hour) once the app is public.

### Phase 3 candidates (not planned yet)

- Auth (Clerk) and per-user leaderboard backed by Supabase.
- Community-submitted missions with review queue.
- Paste-your-own-key flow when the funded credit runs out.
- Instagram share cards generated server-side per mission pass.

---

## 9. Execution Notes for Claude Code

- Complete **one task at a time**. After each task, run `npm run build` (or the relevant check) before moving on.
- If a task fails or the scope creeps past 5 minutes, stop and report the blocker. Do not chain fixes.
- Do not install dependencies not listed in this plan without flagging it first.
- Do not change the mission content, rubrics, or XP values without explicit instruction. They are product decisions, not implementation details.
- Commit after each phase (`PHASE 0 complete`, `PHASE 1 complete`, etc.) so rollback is easy.
- When unsure about a copy or UX choice, prefer the simpler option and leave a `// TODO(yuko):` comment.

---

## 10. Definition of Done for the Hackathon

1. Repo is public on GitHub with a clean history and a working README.
2. Production URL loads, onboards a new user, and runs Mission 1 successfully.
3. All 5 missions are reachable; at least Mission 1 has been passed live on the deployed site.
4. `npm run build` and `npm run lint` both pass with zero warnings.
5. `PLAN.md` (this file) is committed to the repo root so future contributors have full context.

Ship it.
